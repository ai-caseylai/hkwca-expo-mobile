import { restFetch } from './api';

export type Submission = {
  id: string;
  batch_id?: string | null;
  category?: string | null;
  period?: string | null;
  pond_id?: string | null;
  file_url: string;
  submission_timestamp: string;
  latitude?: number | null;
  longitude?: number | null;
  payment_status?: string | null;
  payment_amount?: number | null;
  ponds?: { name?: string | null; pond_id?: string | null } | null;
  owners?: { name?: string | null; owner_id?: string | null } | null;
};

export type SubmissionCategory = '魚塘相片' | '雀鳥相片';

export async function fetchSubmissions(options: {
  category: SubmissionCategory;
  periodFilter?: string; // 'all' or period id
  pondFilter?: string; // 'all' or pond uuid
  startIso?: string;
  endIso?: string;
  limit?: number;
}): Promise<Submission[]> {
  const { category, periodFilter = 'all', pondFilter = 'all', startIso, endIso, limit = 50 } = options;

  let q = `/submissions?select=*,ponds(name,pond_id),owners(name,owner_id)&is_deleted=eq.false&category=eq.${encodeURIComponent(
    category
  )}&order=submission_timestamp.desc&limit=${limit}`;

  if (periodFilter !== 'all') q += `&period=eq.${encodeURIComponent(periodFilter)}`;
  if (pondFilter !== 'all') q += `&pond_id=eq.${encodeURIComponent(pondFilter)}`;
  if (startIso) q += `&submission_timestamp=gte.${encodeURIComponent(startIso)}`;
  if (endIso) q += `&submission_timestamp=lte.${encodeURIComponent(endIso)}`;

  return (await restFetch<Submission[]>(q)) || [];
}

export async function fetchSubmissionDetail(options: { id?: string; batchId?: string }): Promise<Submission[]> {
  const { id, batchId } = options;
  if (!id && !batchId) return [];

  let q = `/submissions?select=*,ponds(name,pond_id),owners(name,owner_id)&is_deleted=eq.false&order=submission_timestamp.asc`;
  if (batchId) q += `&batch_id=eq.${encodeURIComponent(batchId)}`;
  else q += `&id=eq.${encodeURIComponent(id!)}`;

  return (await restFetch<Submission[]>(q)) || [];
}

export async function softDeleteSubmission(id: string): Promise<void> {
  await restFetch<void>(`/submissions?id=eq.${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { Prefer: 'return=minimal' },
    body: { is_deleted: true },
  });
}
