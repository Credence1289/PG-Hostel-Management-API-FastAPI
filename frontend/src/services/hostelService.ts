import { http } from './api'
import type { Hostel, Room, Mess } from '../types'

export async function fetchHostels() {
  const { data } = await http.get<Hostel[]>('/hostels')
  return data
}

export async function fetchHostelById(hostelId: string) {
  const { data } = await http.get<Hostel>(`/hostels/${hostelId}`)
  return data
}

export async function fetchRoomsForHostel(hostelId: string) {
  const { data } = await http.get<Room[]>(`/hostels/${hostelId}/rooms`)
  return data
}

export async function fetchMyHostels() {
  const { data } = await http.get<Hostel[]>('/hostels/my')
  return data
}

export async function createHostel(payload: Partial<Hostel>) {
  const { data } = await http.post<Hostel>('/hostels', payload)
  return data
}

export async function updateHostel(hostelId: string, payload: Partial<Hostel>) {
  const { data } = await http.patch<Hostel>(`/hostels/${hostelId}`, payload)
  return data
}

export async function deleteHostel(hostelId: string) {
  await http.delete(`/hostels/${hostelId}`)
}

export async function createRoom(hostelId: string, payload: Partial<Room>) {
  const { data } = await http.post<Room>(`/hostels/${hostelId}/rooms`, payload)
  return data
}

export async function updateRoom(roomId: string, payload: Partial<Room>) {
  const { data } = await http.patch<Room>(`/rooms/${roomId}`, payload)
  return data
}

export async function deleteRoom(roomId: string) {
  await http.delete(`/rooms/${roomId}`)
}

export async function fetchMessForHostel(hostelId: string) {
  const { data } = await http.get<Mess[]>(`/hostels/${hostelId}/mess`)
  return data
}

export async function createMess(hostelId: string, payload: Partial<Mess>) {
  const { data } = await http.post<Mess>(`/hostels/${hostelId}/mess`, payload)
  return data
}

export async function updateMess(messId: string, payload: Partial<Mess>) {
  const { data } = await http.patch<Mess>(`/mess/${messId}`, payload)
  return data
}

export async function deleteMess(messId: string) {
  await http.delete(`/mess/${messId}`)
}
