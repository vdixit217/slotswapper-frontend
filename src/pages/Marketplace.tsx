import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { eventService } from '../services/event';
import { swapService } from '../services/swap';
import { Event, EventStatus, User } from '../types';
import { toast, ToastContainer } from 'react-toastify';
import Layout from '../components/Layout';
import './Marketplace.css';

const Marketplace: React.FC = () => {
  const [swappableSlots, setSwappableSlots] = useState<Event[]>([]);
  const [mySwappableSlots, setMySwappableSlots] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSlot, setSelectedSlot] = useState<Event | null>(null);
  const [showSwapModal, setShowSwapModal] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [slotsResponse, myEventsResponse] = await Promise.all([
        swapService.getSwappableSlots(),
        eventService.getMyEvents(),
      ]);

      setSwappableSlots(slotsResponse.data?.slots || []);
      
      const mySwappable = (myEventsResponse.data?.events || []).filter(
        (event) => event.status === EventStatus.SWAPPABLE
      );
      setMySwappableSlots(mySwappable);
    } catch (error: any) {
      toast.error('Failed to fetch marketplace data');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestSwap = (slot: Event) => {
    if (mySwappableSlots.length === 0) {
      toast.warning('You need to have at least one swappable slot to request a swap!');
      return;
    }
    setSelectedSlot(slot);
    setShowSwapModal(true);
  };

  const handleConfirmSwap = async (mySlotId: string) => {
    if (!selectedSlot) return;

    try {
      await swapService.createSwapRequest(mySlotId, selectedSlot._id);
      toast.success('Swap request sent successfully!');
      setShowSwapModal(false);
      setSelectedSlot(null);
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to send swap request');
    }
  };

  const getUserFromEvent = (event: Event): User | null => {
    if (typeof event.userId === 'object' && event.userId !== null) {
      return event.userId as User;
    }
    return null;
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
      <div className="marketplace">
        <div className="marketplace-header">
          <h1 className="page-title">🏪 Marketplace</h1>
          <p className="page-subtitle">
            Browse available slots from other users and request a swap
          </p>
        </div>

        {swappableSlots.length === 0 ? (
          <div className="empty-state">
            <p>No swappable slots available at the moment. Check back later!</p>
          </div>
        ) : (
          <div className="slots-grid">
            {swappableSlots.map((slot) => {
              const user = getUserFromEvent(slot);
              return (
                <div key={slot._id} className="slot-card">
                  <div className="slot-header">
                    <h3 className="slot-title">{slot.title}</h3>
                    <span className="slot-user">👤 {user?.name || 'Unknown'}</span>
                  </div>
                  <div className="slot-time">
                    <p>
                      🕐 {format(new Date(slot.startTime), 'MMM dd, yyyy HH:mm')} -{' '}
                      {format(new Date(slot.endTime), 'HH:mm')}
                    </p>
                  </div>
                  <button
                    onClick={() => handleRequestSwap(slot)}
                    className="btn-swap"
                    disabled={mySwappableSlots.length === 0}
                  >
                    {mySwappableSlots.length === 0 ? 'No Swappable Slots' : 'Request Swap'}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {showSwapModal && selectedSlot && (
          <div className="modal-overlay" onClick={() => setShowSwapModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <h2 className="modal-title">Select Your Slot to Swap</h2>
              <div className="swap-details">
                <div className="their-slot">
                  <h4>Their Slot:</h4>
                  <p className="slot-name">{selectedSlot.title}</p>
                  <p className="slot-time-text">
                    {format(new Date(selectedSlot.startTime), 'MMM dd, yyyy HH:mm')} -{' '}
                    {format(new Date(selectedSlot.endTime), 'HH:mm')}
                  </p>
                </div>
                <div className="swap-arrow">⇄</div>
                <div className="your-slots">
                  <h4>Choose Your Slot:</h4>
                  {mySwappableSlots.map((slot) => (
                    <div
                      key={slot._id}
                      className="my-slot-option"
                      onClick={() => handleConfirmSwap(slot._id)}
                    >
                      <p className="slot-name">{slot.title}</p>
                      <p className="slot-time-text">
                        {format(new Date(slot.startTime), 'MMM dd, HH:mm')} -{' '}
                        {format(new Date(slot.endTime), 'HH:mm')}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
              <button onClick={() => setShowSwapModal(false)} className="btn-cancel">
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Marketplace;

