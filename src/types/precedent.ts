export interface Precedent {
  cm_precedentid: string;
  cm_name: string;
  cm_category?: number;
  cm_description?: string;
  createdon?: string;
}

export interface MatterPrecedent {
  cm_matter_cm_precedentid: string;
  _cm_matter_value: string;
  _cm_precedent_value: string;
  cm_Precedent?: {
    cm_precedentid: string;
    cm_name: string;
    cm_category?: number;
  };
}
