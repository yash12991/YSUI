import { NextRequest, NextResponse } from 'next/server';
import { orchestrateModification } from '@/lib/agents';
import { ApiResponse, GenerationResult } from '@/types';
import { addVersion } from '@/lib/store';
import { createVersion } from '@/lib/db/queries';
import { createNextProjectFiles } from '@/lib/generation/projectFiles';
import { tryDeterministicModify } from '@/lib/ltnc/deterministicModify';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        if (!body.prompt || body.prompt.trim().length === 0) {
            return NextResponse.json<ApiResponse<null>>(
                { success: false, error: 'Modification prompt is required' },
                { status: 400 }
            );
        }

        if (!body.currentCode) {
            return NextResponse.json<ApiResponse<null>>(
                { success: false, error: 'Current code is required for modification' },
                { status: 400 }
            );
        }

        const deterministic = tryDeterministicModify(body.prompt, body.currentCode);

        const result: GenerationResult = deterministic.matched
            ? {
                plan: {
                    layout: body.previousLayout || 'single-column',
                    components: [],
                    reasoning: deterministic.summary,
                },
                generation: {
                    code: deterministic.code,
                    componentList: body.previousComponentList || [],
                },
                explanation: {
                    explanation: deterministic.summary,
                    componentChoices: [],
                    layoutReason: 'Deterministic LTNC edit (0 AI tokens used).',
                },
                version: (body.currentVersion || 0) + 1,
                timestamp: new Date().toISOString(),
                userPrompt: body.prompt,
            }
            : await orchestrateModification({
                prompt: body.prompt,
                currentCode: body.currentCode,
                currentVersion: body.currentVersion || 0,
                previousLayout: body.previousLayout,
                previousComponentList: body.previousComponentList,
            });
        result.files = createNextProjectFiles(result, body.projectName || result.userPrompt);

        addVersion({
            version: result.version,
            code: result.generation.code,
            prompt: result.userPrompt,
            plan: result.plan,
            explanation: result.explanation,
            timestamp: result.timestamp,
        });

        if (body.projectId) {
            await createVersion(body.projectId, result.version, result.generation.code, {
                plan: result.plan,
                explanation: result.explanation,
                prompt: result.userPrompt,
                files: result.files,
            }, undefined, { files: result.files });
            result.projectId = body.projectId;
            result.downloadUrl = `/api/projects/${body.projectId}/download`;
        }

        return NextResponse.json<ApiResponse<GenerationResult>>(
            { success: true, data: result },
            { status: 200 }
        );
    } catch (error) {
        console.error('[API /modify] Error:', error);
        return NextResponse.json<ApiResponse<null>>(
            { success: false, error: error instanceof Error ? error.message : 'Modification failed' },
            { status: 500 }
        );
    }
}
