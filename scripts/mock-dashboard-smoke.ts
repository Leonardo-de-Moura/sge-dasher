import assert from 'node:assert/strict';
import { handleMockRequest } from '../src/shared/api/mockAdapter';

const bootstrap = await handleMockRequest<{ token: string }>('/auth/admin-bootstrap', {
  method: 'POST',
  body: JSON.stringify({ name: 'Admin Smoke', email: 'admin.smoke@ifce.edu.br', password: 'smoke-test' }),
});
assert.ok(bootstrap.token.startsWith('mock-'));

// Same requests issued together by useAdminDashboard.
const [metrics, auditLogs, discrepancies] = await Promise.all([
  handleMockRequest<{
    totalRegistrations: number;
    confirmedParticipants: number;
    pendingRegistrations: number;
    occupiedSlots: number;
  }>('/admin/metricas'),
  handleMockRequest<unknown[]>('/admin/auditoria?limit=5'),
  handleMockRequest<Array<{ storedOccupiedSlots: number; calculatedOccupiedSlots: number }>>('/admin/auditoria/vagas'),
]);

assert.equal(metrics.confirmedParticipants, metrics.occupiedSlots);
assert.ok(metrics.pendingRegistrations > 0);
assert.ok(metrics.totalRegistrations > metrics.confirmedParticipants);
assert.ok(Array.isArray(auditLogs));
assert.deepEqual(discrepancies, []);

const performance = await handleMockRequest<{
  totalRegistrations: number;
  confirmedParticipants: number;
  pendingRegistrations: number;
  occupancyRate: number;
  events: Array<{ status: string; occupancyRate: number; pendingRegistrations: number }>;
}>('/events/dashboard/performance');
assert.ok(performance.pendingRegistrations > 0);
assert.equal(performance.totalRegistrations, performance.confirmedParticipants + performance.pendingRegistrations);
assert.equal(performance.occupancyRate, 70);

await handleMockRequest('/admin/eventos/1/cancelar', { method: 'PATCH' });
const afterCancellation = await handleMockRequest<typeof metrics>('/admin/metricas');
assert.equal(afterCancellation.occupiedSlots, 28);
const cancelledPerformance = await handleMockRequest<typeof performance>('/events/dashboard/performance');
const cancelledEvent = cancelledPerformance.events.find((event) => event.status === 'Cancelado');
assert.ok(cancelledEvent);
assert.equal(cancelledEvent.occupancyRate, 0);
assert.equal(cancelledPerformance.occupancyRate, 70);

console.log('Mock admin dashboard and occupancy smoke checks passed.');
