export interface Matter {
  cm_matterid: string;
  cm_name: string;
  cm_stage: number;
  cm_status: number;
  cm_opendate?: string;

  _cm_feeearner_value?: string;
  _cm_team_value?: string;

  cm_FeeEarner?: {
    cm_name: string;
  };

  cm_Client?: {
    cm_name: string;
  }

  cm_Team?: {
    cm_name: string;
  }

  cm_Supervisor?: {
    cm_name: string;
  };
}