import api from './api';
import { Event, SwapRequest, ApiResponse } from '../types';

export const swapService = {
  getSwappableSlots: async (): Promise<ApiResponse<{ slots: Event[]; count: number }>> => {
    const response = await api.get<ApiResponse<{ slots: Event[]; count: number }>>(
      '/swappable-slots'
    );
    return response.data;
  },

  createSwapRequest: async (
    mySlotId: string,
    theirSlotId: string
  ): Promise<ApiResponse<{ swapRequest: SwapRequest }>> => {
    const response = await api.post<ApiResponse<{ swapRequest: SwapRequest }>>('/swap-request', {
      mySlotId,
      theirSlotId,
    });
    return response.data;
  },

  respondToSwapRequest: async (
    requestId: string,
    accept: boolean
  ): Promise<ApiResponse<{ swapRequest: SwapRequest }>> => {
    const response = await api.post<ApiResponse<{ swapRequest: SwapRequest }>>(
      `/swap-response/${requestId}`,
      { accept }
    );
    return response.data;
  },

  getIncomingSwapRequests: async (): Promise<
    ApiResponse<{ requests: SwapRequest[]; count: number }>
  > => {
    const response = await api.get<ApiResponse<{ requests: SwapRequest[]; count: number }>>(
      '/swap-requests/incoming'
    );
    return response.data;
  },

  getOutgoingSwapRequests: async (): Promise<
    ApiResponse<{ requests: SwapRequest[]; count: number }>
  > => {
    const response = await api.get<ApiResponse<{ requests: SwapRequest[]; count: number }>>(
      '/swap-requests/outgoing'
    );
    return response.data;
  },
};

