export interface Team {
  cm_teamid: string;
  cm_name: string;
  cm_description?: string;
  createdon?: string;
}

export interface FeeEarner {
  cm_feeearnerid: string;
  cm_name: string;
  cm_email?: string;
  _cm_team_value?: string;
  cm_Team?: {
    cm_name: string;
  };
}

export interface TeamMember {
  cm_teammemberid: string;
  _cm_team_value: string;
  _cm_feeearner_value: string;
  cm_FeeEarner?: {
    cm_name: string;
    cm_email?: string;
  };
  cm_Team?: {
    cm_name: string;
  };
}
