import api from './api';
import { Event, EventStatus, ApiResponse } from '../types';

export const eventService = {
  createEvent: async (
    title: string,
    startTime: string,
    endTime: string,
    status: EventStatus = EventStatus.BUSY
  ): Promise<ApiResponse<{ event: Event }>> => {
    const response = await api.post<ApiResponse<{ event: Event }>>('/events', {
      title,
      startTime,
      endTime,
      status,
    });
    return response.data;
  },

  getMyEvents: async (): Promise<ApiResponse<{ events: Event[]; count: number }>> => {
    const response = await api.get<ApiResponse<{ events: Event[]; count: number }>>('/events');
    return response.data;
  },

  getEventById: async (id: string): Promise<ApiResponse<{ event: Event }>> => {
    const response = await api.get<ApiResponse<{ event: Event }>>(`/events/${id}`);
    return response.data;
  },

  updateEvent: async (
    id: string,
    updates: Partial<Event>
  ): Promise<ApiResponse<{ event: Event }>> => {
    const response = await api.put<ApiResponse<{ event: Event }>>(`/events/${id}`, updates);
    return response.data;
  },

  deleteEvent: async (id: string): Promise<ApiResponse> => {
    const response = await api.delete<ApiResponse>(`/events/${id}`);
    return response.data;
  },
};

