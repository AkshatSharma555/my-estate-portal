import { describe, it, expect, vi, afterEach } from 'vitest';
import { apiClient, getAllProjects, getProjectById, submitInquiry, loginAdmin } from '../services/api';

describe('API Service Client', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns project list payload on getAllProjects success', async () => {
    const payload = { count: 1, data: [{ _id: '1', name: 'Concept Pavilion' }] };
    const getSpy = vi.spyOn(apiClient, 'get').mockResolvedValueOnce({ data: payload });

    const result = await getAllProjects();
    expect(getSpy).toHaveBeenCalledWith('/projects/all');
    expect(result).toEqual(payload);
  });

  it('returns single project payload on getProjectById success', async () => {
    const payload = { data: { _id: 'abc123', name: 'Concept Residence' } };
    const getSpy = vi.spyOn(apiClient, 'get').mockResolvedValueOnce({ data: payload });

    const result = await getProjectById('abc123');
    expect(getSpy).toHaveBeenCalledWith('/projects/abc123');
    expect(result).toEqual(payload);
  });

  it('submits inquiry data and propagates API errors on failure', async () => {
    const postSpy = vi.spyOn(apiClient, 'post')
      .mockResolvedValueOnce({ data: { message: 'Submitted' } })
      .mockRejectedValueOnce(new Error('Network Error'));

    const ok = await submitInquiry({ name: 'Test User', email: 'test@example.com', message: 'Hello' });
    expect(postSpy).toHaveBeenCalledWith('/inquiries/submit', {
      name: 'Test User',
      email: 'test@example.com',
      message: 'Hello',
    });
    expect(ok.message).toBe('Submitted');

    await expect(loginAdmin({ username: 'admin', password: 'wrong' })).rejects.toThrow('Network Error');
  });
});
