import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { swapService } from '../services/swap';
import { socketService } from '../services/socket';
import { SwapRequest, SwapRequestStatus, Event, User } from '../types';
import { toast, ToastContainer } from 'react-toastify';
import Layout from '../components/Layout';
import './Requests.css';

const Requests: React.FC = () => {
  const [incomingRequests, setIncomingRequests] = useState<SwapRequest[]>([]);
  const [outgoingRequests, setOutgoingRequests] = useState<SwapRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'incoming' | 'outgoing'>('incoming');

  useEffect(() => {
    fetchRequests();
    setupWebSocket();

    return () => {
      socketService.offSwapNotification();
    };
  }, []);

  const setupWebSocket = () => {
    socketService.onSwapNotification((notification) => {
      console.log('Received notification:', notification);
      
      if (notification.type === 'NEW_SWAP_REQUEST') {
        toast.info('🔔 You have a new swap request!');
        fetchRequests();
      } else if (notification.type === 'SWAP_ACCEPTED') {
        toast.success('✅ Your swap request was accepted!');
        fetchRequests();
      } else if (notification.type === 'SWAP_REJECTED') {
        toast.error('❌ Your swap request was rejected');
        fetchRequests();
      }
    });
  };

  const fetchRequests = async () => {
    try {
      const [incomingResponse, outgoingResponse] = await Promise.all([
        swapService.getIncomingSwapRequests(),
        swapService.getOutgoingSwapRequests(),
      ]);

      setIncomingRequests(incomingResponse.data?.requests || []);
      setOutgoingRequests(outgoingResponse.data?.requests || []);
    } catch (error: any) {
      toast.error('Failed to fetch swap requests');
    } finally {
      setLoading(false);
    }
  };

  const handleResponse = async (requestId: string, accept: boolean) => {
    try {
      await swapService.respondToSwapRequest(requestId, accept);
      toast.success(accept ? 'Swap accepted! Slots exchanged.' : 'Swap rejected.');
      fetchRequests();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to respond to swap request');
    }
  };

  const getStatusBadgeClass = (status: SwapRequestStatus) => {
    switch (status) {
      case SwapRequestStatus.ACCEPTED:
        return 'status-accepted';
      case SwapRequestStatus.REJECTED:
        return 'status-rejected';
      default:
        return 'status-pending';
    }
  };

  const renderSlotInfo = (event: Event | undefined, label: string) => {
    if (!event) return null;
    
    return (
      <div className="slot-info">
        <h4>{label}</h4>
        <p className="slot-title-text">{event.title}</p>
        <p className="slot-time-text">
          {format(new Date(event.startTime), 'MMM dd, yyyy HH:mm')} -{' '}
          {format(new Date(event.endTime), 'HH:mm')}
        </p>
      </div>
    );
  };

  if (loading) {
    return (
      <Layout>
        <div className="loading">Loading...</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <ToastContainer position="top-right" autoClose={3000} />
      <div className="requests">
        <h1 className="page-title">📬 Swap Requests</h1>

        <div className="tabs">
          <button
            className={`tab ${activeTab === 'incoming' ? 'active' : ''}`}
            onClick={() => setActiveTab('incoming')}
          >
            Incoming ({incomingRequests.filter((r) => r.status === SwapRequestStatus.PENDING).length})
          </button>
          <button
            className={`tab ${activeTab === 'outgoing' ? 'active' : ''}`}
            onClick={() => setActiveTab('outgoing')}
          >
            Outgoing ({outgoingRequests.filter((r) => r.status === SwapRequestStatus.PENDING).length})
          </button>
        </div>

        {activeTab === 'incoming' && (
          <div className="requests-list">
            {incomingRequests.length === 0 ? (
              <div className="empty-state">
                <p>No incoming swap requests</p>
              </div>
            ) : (
              incomingRequests.map((request) => (
                <div key={request._id} className="request-card">
                  <div className="request-header">
                    <div className="requester-info">
                      <span className="requester-name">
                        👤 {(request.requesterId as User).name}
                      </span>
                      <span className={`status-badge ${getStatusBadgeClass(request.status)}`}>
                        {request.status}
                      </span>
                    </div>
                    <span className="request-date">
                      {format(new Date(request.createdAt), 'MMM dd, HH:mm')}
                    </span>
                  </div>

                  <div className="swap-details-grid">
                    {renderSlotInfo(request.requesterSlotId, "They're offering:")}
                    <div className="swap-arrow-container">
                      <span className="swap-arrow-icon">⇄</span>
                    </div>
                    {renderSlotInfo(request.targetSlotId, "For your:")}
                  </div>

                  {request.status === SwapRequestStatus.PENDING && (
                    <div className="request-actions">
                      <button
                        onClick={() => handleResponse(request._id, true)}
                        className="btn-accept"
                      >
                        ✓ Accept
                      </button>
                      <button
                        onClick={() => handleResponse(request._id, false)}
                        className="btn-reject"
                      >
                        ✕ Reject
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'outgoing' && (
          <div className="requests-list">
            {outgoingRequests.length === 0 ? (
              <div className="empty-state">
                <p>No outgoing swap requests</p>
              </div>
            ) : (
              outgoingRequests.map((request) => (
                <div key={request._id} className="request-card">
                  <div className="request-header">
                    <div className="requester-info">
                      <span className="requester-name">
                        To: 👤 {(request.targetUserId as User).name}
                      </span>
                      <span className={`status-badge ${getStatusBadgeClass(request.status)}`}>
                        {request.status}
                      </span>
                    </div>
                    <span className="request-date">
                      {format(new Date(request.createdAt), 'MMM dd, HH:mm')}
                    </span>
                  </div>

                  <div className="swap-details-grid">
                    {renderSlotInfo(request.requesterSlotId, "You're offering:")}
                    <div className="swap-arrow-container">
                      <span className="swap-arrow-icon">⇄</span>
                    </div>
                    {renderSlotInfo(request.targetSlotId, "For their:")}
                  </div>

                  {request.status === SwapRequestStatus.PENDING && (
                    <div className="pending-message">
                      <p>⏳ Waiting for response...</p>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Requests;

