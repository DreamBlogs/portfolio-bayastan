import type { PortfolioData } from '../types/portfolio.ts';
import { profileData } from './profile.ts';
import { lilyStagesData } from './lilyStages.ts';
import { skillsData } from './skills.ts';
import { projectsData } from './projects.ts';

export const portfolioData: PortfolioData = {
  profile: profileData,
  lilyStages: lilyStagesData,
  skills: skillsData,
  projects: projectsData,
};

export { profileData, lilyStagesData, skillsData, projectsData };
