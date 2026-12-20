import type { RoadmapDefinition } from '../types/roadmap';
import { devopsRoadmap } from './devops';

export const ROADMAPS: RoadmapDefinition[] = [devopsRoadmap];

export function getRoadmapById(id: string | null): RoadmapDefinition | null {
    if (!id) return null;
    return ROADMAPS.find((r) => r.id === id) ?? null;
}
