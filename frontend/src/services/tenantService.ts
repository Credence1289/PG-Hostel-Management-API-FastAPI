import { http } from './api'
import type { Complaint, Lease, LeaseMember, LedgerEntry, Room } from '../types'

export async function fetchOwnerLeases() {
  const { data } = await http.get<Lease[]>('/leases')
  return data
}

export async function fetchMyLeases() {
  const { data } = await http.get<Lease[]>('/renters/me/leases')
  return data
}

export async function fetchLeaseById(leaseId: string) {
  const { data } = await http.get<Lease>(`/leases/${leaseId}`)
  return data
}

export interface LeaseCreatePayload {
  start_date: string
  end_date?: string | null
  monthly_rent: number | string
  security_deposit?: number | string | null
  mess_id?: string | null
}

export async function createLease(roomId: string, payload: LeaseCreatePayload) {
  // Lease is always created with status PENDING by the backend regardless of
  // what (if anything) is sent here - owner approval decides the final status.
  const { data } = await http.post<Lease>(`/rooms/${roomId}/leases`, payload)
  return data
}

export async function updateLease(leaseId: string, payload: Partial<Lease>) {
  const { data } = await http.patch<Lease>(`/leases/${leaseId}`, payload)
  return data
}

export async function terminateLease(leaseId: string) {
  const { data } = await http.patch<Lease>(`/leases/${leaseId}/terminate`)
  return data
}

export async function approveLease(leaseId: string) {
  const { data } = await http.patch<Lease>(`/leases/${leaseId}/approve`)
  return data
}

export async function rejectLease(leaseId: string) {
  const { data } = await http.patch<Lease>(`/leases/${leaseId}/reject`)
  return data
}

export async function fetchLeaseMembers(leaseId: string) {
  const { data } = await http.get<LeaseMember[]>(`/leases/${leaseId}/members`)
  return data
}

export async function addLeaseMember(leaseId: string, payload: { renter_id: string; joined_at?: string | null }) {
  const { data } = await http.post<LeaseMember>(`/leases/${leaseId}/members`, payload)
  return data
}

export async function leaveLeaseMember(leaseId: string, renterId: string) {
  const { data } = await http.patch<LeaseMember>(`/leases/${leaseId}/members/${renterId}/leave`)
  return data
}

export async function fetchMyComplaints() {
  const { data } = await http.get<Complaint[]>('/complaints/me')
  return data
}

export async function fetchComplaints() {
  const { data } = await http.get<Complaint[]>('/complaints')
  return data
}

export async function createComplaint(payload: Partial<Complaint> & { room_id: string }) {
  const { data } = await http.post<Complaint>('/complaints', payload)
  return data
}

export async function updateComplaint(complaintId: string, payload: Partial<Complaint>) {
  const { data } = await http.patch<Complaint>(`/complaints/${complaintId}`, payload)
  return data
}

export async function deleteComplaint(complaintId: string) {
  await http.delete(`/complaints/${complaintId}`)
}

export async function fetchMyLedger() {
  const { data } = await http.get<LedgerEntry[]>('/renters/me/ledger')
  return data
}

// Shared "household diary" for a lease - every current/past roommate on the
// lease can see all entries here, not just the ones they personally added.
export async function fetchLeaseLedger(leaseId: string) {
  const { data } = await http.get<LedgerEntry[]>(`/leases/${leaseId}/ledger`)
  return data
}

export async function createLedgerEntry(payload: Partial<LedgerEntry> & { lease_id: string; transaction_type: string; amount: number | string; transaction_date: string; status: string }) {
  const { data } = await http.post<LedgerEntry>('/renters/me/ledger', payload)
  return data
}

export async function updateLedgerEntry(ledgerId: string, payload: Partial<LedgerEntry>) {
  const { data } = await http.patch<LedgerEntry>(`/ledger/${ledgerId}`, payload)
  return data
}

export async function deleteLedgerEntry(ledgerId: string) {
  await http.delete(`/ledger/${ledgerId}`)
}

export async function fetchRoom(roomId: string) {
  const { data } = await http.get<Room>(`/rooms/${roomId}`)
  return data
}