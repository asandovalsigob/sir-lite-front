export interface IEmpresa {
  id_empresa: number;
  codigo: string;
  nombre: string;
  tipo: string;
  configuracion: Record<string, any>;
  activa: boolean;
  fecha_creacion: string;
}

export interface IEmpresaWithSubscripciones extends IEmpresa {
  subscripciones: any[];
}

export interface ICreateEmpresaPayload {
  codigo: string;
  nombre: string;
  tipo: string;
  configuracion: {
    timezone: string;
    currency: string;
    language: string;
    fiscal_year_start: string;
  };
  activa: boolean;
}

export interface IUpdateEmpresaPayload {
  codigo?: string;
  nombre?: string;
  tipo?: string;
  configuracion?: {
    timezone?: string;
    currency?: string;
    language?: string;
    fiscal_year_start?: string;
  };
  activa?: boolean;
}
