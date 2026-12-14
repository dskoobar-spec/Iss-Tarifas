import type {
  AgreementRecord,
  BootstrapPayload,
  ClsClientRecord,
  DirectorySummary,
  PortalSettings,
  PortRecord,
  SubterminalRecord,
  SurchargeFormInput,
  SurchargeRecord,
  TariffFormInput,
  TariffRecord,
  TerminalRecord,
} from './types';

async function parseJson<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg =
      typeof (data as { error?: unknown }).error === 'string'
        ? (data as { error: string }).error
        : `Error de servidor (${res.status})`;
    throw new Error(msg);
  }
  return data as T;
}

export async function fetchBootstrap(): Promise<BootstrapPayload> {
  const res = await fetch('/api/bootstrap');
  return parseJson<BootstrapPayload>(res);
}

export async function fetchTariffs(includePrivate = true): Promise<TariffRecord[]> {
  const res = await fetch(`/api/tariffs?includePrivate=${includePrivate ? 'true' : 'false'}`);
  const data = await parseJson<{ tariffs: TariffRecord[] }>(res);
  return data.tariffs;
}

export async function createTariff(
  input: TariffFormInput
): Promise<{ tariff: TariffRecord; summary: DirectorySummary }> {
  const res = await fetch('/api/tariffs', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  return parseJson(res);
}

export async function updateTariff(
  id: string,
  input: TariffFormInput
): Promise<{ tariff: TariffRecord; summary: DirectorySummary }> {
  const res = await fetch(`/api/tariffs/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  return parseJson(res);
}

export async function deleteTariff(
  id: string
): Promise<{ deleted: boolean; summary: DirectorySummary }> {
  const res = await fetch(`/api/tariffs/${encodeURIComponent(id)}`, { method: 'DELETE' });
  return parseJson(res);
}

export async function createPort(input: {
  name: string;
  code: string;
  state: string;
  coast: string;
  authority: string;
}): Promise<{ port: PortRecord; summary: DirectorySummary }> {
  const res = await fetch('/api/ports', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  return parseJson(res);
}

export async function deletePort(
  id: string
): Promise<{ deleted: boolean; summary: DirectorySummary }> {
  const res = await fetch(`/api/ports/${encodeURIComponent(id)}`, { method: 'DELETE' });
  return parseJson(res);
}

export async function createTerminal(input: {
  portId: string;
  code: string;
  name: string;
  operator: string;
  specialty: string;
  berths: number;
  maxDraftM: number;
  notes: string;
}): Promise<{ terminal: TerminalRecord; summary: DirectorySummary }> {
  const res = await fetch('/api/terminals', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  return parseJson(res);
}

export async function deleteTerminal(
  id: string
): Promise<{ deleted: boolean; summary: DirectorySummary }> {
  const res = await fetch(`/api/terminals/${encodeURIComponent(id)}`, { method: 'DELETE' });
  return parseJson(res);
}

export async function createSubterminal(input: {
  portId: string;
  terminalId: string;
  code: string;
  name: string;
  berthPosition: string;
  notes: string;
}): Promise<{ subterminal: SubterminalRecord; summary: DirectorySummary }> {
  const res = await fetch('/api/subterminals', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  return parseJson(res);
}

export async function deleteSubterminal(
  id: string
): Promise<{ deleted: boolean; summary: DirectorySummary }> {
  const res = await fetch(`/api/subterminals/${encodeURIComponent(id)}`, { method: 'DELETE' });
  return parseJson(res);
}

export async function createClsClient(input: {
  code: string;
  name: string;
  category: string;
  contactEmail: string;
  billingCurrency: 'USD' | 'MXN';
  notes: string;
}): Promise<{ clsClient: ClsClientRecord; summary: DirectorySummary }> {
  const res = await fetch('/api/cls-clients', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  return parseJson(res);
}

export async function deleteClsClient(
  id: string
): Promise<{ deleted: boolean; summary: DirectorySummary }> {
  const res = await fetch(`/api/cls-clients/${encodeURIComponent(id)}`, { method: 'DELETE' });
  return parseJson(res);
}

export async function fetchSurcharges(): Promise<SurchargeRecord[]> {
  const res = await fetch('/api/surcharges');
  const data = await parseJson<{ surcharges: SurchargeRecord[] }>(res);
  return data.surcharges;
}

export async function createSurcharge(
  input: SurchargeFormInput
): Promise<{ surcharge: SurchargeRecord; summary: DirectorySummary }> {
  const res = await fetch('/api/surcharges', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  return parseJson(res);
}

export async function deleteSurcharge(
  id: string
): Promise<{ deleted: boolean; summary: DirectorySummary }> {
  const res = await fetch(`/api/surcharges/${encodeURIComponent(id)}`, { method: 'DELETE' });
  return parseJson(res);
}

export async function fetchAgreements(publicOnly = false): Promise<AgreementRecord[]> {
  const res = await fetch(`/api/agreements?publicOnly=${publicOnly ? 'true' : 'false'}`);
  const data = await parseJson<{ agreements: AgreementRecord[] }>(res);
  return data.agreements;
}

export function uploadAgreementWithProgress(
  payload: {
    file: File;
    title: string;
    clsClientId: string;
    portId: string | null;
    cargoService: string;
    referenceCode: string;
    effectiveDate: string;
    expiryDate: string | null;
    isPublic: boolean;
  },
  onProgress: (percent: number) => void
): Promise<{ agreement: AgreementRecord; summary: DirectorySummary }> {
  return new Promise((resolve, reject) => {
    const formData = new FormData();
    formData.append('file', payload.file);
    formData.append('title', payload.title);
    formData.append('clsClientId', payload.clsClientId);
    if (payload.portId) formData.append('portId', payload.portId);
    formData.append('cargoService', payload.cargoService);
    formData.append('referenceCode', payload.referenceCode);
    formData.append('effectiveDate', payload.effectiveDate);
    if (payload.expiryDate) formData.append('expiryDate', payload.expiryDate);
    formData.append('isPublic', payload.isPublic ? 'true' : 'false');

    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/agreements/upload', true);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText || '{}');
        if (xhr.status >= 200 && xhr.status < 300) {
          onProgress(100);
          resolve(data as { agreement: AgreementRecord; summary: DirectorySummary });
        } else {
          reject(new Error(data.error || `Error al subir archivo (${xhr.status})`));
        }
      } catch {
        reject(new Error('Respuesta inesperada al subir el documento.'));
      }
    };

    xhr.onerror = () => reject(new Error('Error de red al cargar el acuerdo CLS.'));
    xhr.send(formData);
  });
}

export async function toggleAgreementVisibility(
  id: string,
  isPublic: boolean
): Promise<{ agreement: AgreementRecord; summary: DirectorySummary }> {
  const res = await fetch(`/api/agreements/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ isPublic }),
  });
  return parseJson(res);
}

export async function deleteAgreement(
  id: string
): Promise<{ deleted: boolean; summary: DirectorySummary }> {
  const res = await fetch(`/api/agreements/${encodeURIComponent(id)}`, { method: 'DELETE' });
  return parseJson(res);
}

export async function updatePortalSettings(
  input: Partial<PortalSettings>
): Promise<{ settings: PortalSettings }> {
  const res = await fetch('/api/settings', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  return parseJson(res);
}

export async function uploadPortalMedia(
  file: File,
  target: 'hero' | 'logo'
): Promise<{ url: string; settings: PortalSettings }> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('target', target);
  const res = await fetch('/api/settings/upload-media', {
    method: 'POST',
    body: formData,
  });
  return parseJson(res);
}

export async function importCsvText(csvText: string): Promise<{
  portsCreated: number;
  terminalsCreated: number;
  tariffsInserted: number;
  summary: DirectorySummary;
}> {
  const res = await fetch('/api/import/csv', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ csvText }),
  });
  return parseJson(res);
}

export async function fetchSheetsBridgeScript(): Promise<{ script: string }> {
  const res = await fetch('/api/sheets/script');
  return parseJson(res);
}

export async function pushPortalToSheets(bridgeUrl: string): Promise<{
  ok: boolean;
  spreadsheetUrl?: string;
  counts?: Record<string, number>;
  message: string;
  settings: PortalSettings;
}> {
  const res = await fetch('/api/sheets/push', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ bridgeUrl }),
  });
  return parseJson(res);
}

export async function pullSheetsIntoPortal(bridgeUrl: string): Promise<{
  ok: boolean;
  updatedTariffs: number;
  insertedTariffs: number;
  updatedClsClients: number;
  message: string;
  settings: PortalSettings;
  summary: DirectorySummary;
}> {
  const res = await fetch('/api/sheets/pull', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ bridgeUrl }),
  });
  return parseJson(res);
}

export async function importLiveGoogleSheets(payload: {
  spreadsheetUrl: string;
  replaceExisting: boolean;
  tabs: Array<{
    title: string;
    target: string;
    rows: Array<Record<string, unknown>>;
  }>;
}): Promise<{
  ok: boolean;
  counts: {
    portTariffs: number;
    agency: number;
    husbandry: number;
    crewChange: number;
    clsTariffs: number;
    clsClientsCreated: number;
    portsCreated: number;
    terminalsCreated: number;
    productRates?: number;
  };
  settings: PortalSettings;
  summary: DirectorySummary;
}> {
  const res = await fetch('/api/sheets/import-live', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJson(res);
}

export async function fetchPdaConfig(): Promise<import('./pdaTypes').PdaWorkspaceConfig | null> {
  const res = await fetch('/api/pda/config');
  const data = await parseJson<{ config: import('./pdaTypes').PdaWorkspaceConfig | null }>(res);
  return data.config;
}

export async function savePdaConfig(
  config: import('./pdaTypes').PdaWorkspaceConfig,
  role: string
): Promise<import('./pdaTypes').PdaWorkspaceConfig> {
  const res = await fetch('/api/pda/config', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'x-portal-role': role },
    body: JSON.stringify({ config }),
  });
  const data = await parseJson<{ config: import('./pdaTypes').PdaWorkspaceConfig }>(res);
  return data.config;
}

export async function resetPdaConfig(role: string): Promise<void> {
  const res = await fetch('/api/pda/config', {
    method: 'DELETE',
    headers: { 'x-portal-role': role },
  });
  await parseJson(res);
}

export async function fetchPdaRecords(): Promise<import('./pdaTypes').PdaSavedRecord[]> {
  const res = await fetch('/api/pda/records');
  const data = await parseJson<{ records: import('./pdaTypes').PdaSavedRecord[] }>(res);
  return data.records;
}

export async function savePdaRecord(
  payload: Omit<import('./pdaTypes').PdaSavedRecord, 'id' | 'createdAt' | 'updatedAt'>,
  role: string
): Promise<{
  record: import('./pdaTypes').PdaSavedRecord;
  opsRate: import('./pdaTypes').PdaOpsRateRecord | null;
}> {
  const res = await fetch('/api/pda/records', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-portal-role': role },
    body: JSON.stringify(payload),
  });
  return parseJson(res);
}

export async function savePdaDriveFolder(
  folderUrl: string,
  folderName: string,
  role: string
): Promise<{ pdaDriveFolderUrl: string; pdaDriveFolderName: string }> {
  const res = await fetch('/api/pda/drive-folder', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'x-portal-role': role },
    body: JSON.stringify({ folderUrl, folderName }),
  });
  return parseJson(res);
}

export async function updatePdaRecordLinks(
  id: string,
  links: { sheetUrl?: string | null; drivePdfUrl?: string | null; driveFolderId?: string | null },
  role: string
): Promise<import('./pdaTypes').PdaSavedRecord> {
  const res = await fetch(`/api/pda/records/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', 'x-portal-role': role },
    body: JSON.stringify(links),
  });
  const data = await parseJson<{ record: import('./pdaTypes').PdaSavedRecord }>(res);
  return data.record;
}

export async function deletePdaRecord(id: string, role: string): Promise<void> {
  const res = await fetch(`/api/pda/records/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { 'x-portal-role': role },
  });
  await parseJson(res);
}

export async function fetchPdaOpsRates(): Promise<import('./pdaTypes').PdaOpsRateRecord[]> {
  const res = await fetch('/api/pda/ops-rates');
  const data = await parseJson<{ opsRates: import('./pdaTypes').PdaOpsRateRecord[] }>(res);
  return data.opsRates;
}

export async function upsertPdaOpsRate(
  input: {
    portId: string;
    portName?: string;
    terminalId?: string;
    terminalName?: string;
    product: string;
    vesselType?: string;
    purpose?: string;
    opsRate: number;
    opsRateUnit?: string;
    quantityUnit?: string;
    notes?: string;
  },
  role: string
): Promise<import('./pdaTypes').PdaOpsRateRecord> {
  const res = await fetch('/api/pda/ops-rates', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'x-portal-role': role },
    body: JSON.stringify(input),
  });
  const data = await parseJson<{ opsRate: import('./pdaTypes').PdaOpsRateRecord }>(res);
  return data.opsRate;
}

export async function deletePdaOpsRate(id: string, role: string): Promise<void> {
  const res = await fetch(`/api/pda/ops-rates/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { 'x-portal-role': role },
  });
  await parseJson(res);
}


