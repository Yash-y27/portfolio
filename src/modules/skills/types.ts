export type PublicSkill = {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  proficiency: number | null;
  display_order: number;
};

export type SkillGroup = {
  id: string;
  name: string;
  slug: string;
  display_order: number;
  skills: PublicSkill[];
};
