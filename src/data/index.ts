import type { PortfolioData } from '../types/portfolio.ts';
import { profileData } from './profile.ts';
import { scrollQuotes } from './quotes.ts';
import { skillsData } from './skills.ts';
import { projectsData } from './projects.ts';

export const portfolioData: PortfolioData = {
  profile: profileData,
  quotes: scrollQuotes,
  skills: skillsData,
  projects: projectsData,
};

export { profileData, scrollQuotes, skillsData, projectsData };
