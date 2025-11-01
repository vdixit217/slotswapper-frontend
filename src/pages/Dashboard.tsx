import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { eventService } from '../services/event';
import { Event, EventStatus } from '../types';
import { toast, ToastContainer } from 'react-toastify';
import Layout from '../components/Layout';
import './Dashboard.css';

const Dashboard: React.FC = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    startTime: '',
    endTime: '',
    status: EventStatus.BUSY,
  });

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const response = await eventService.getMyEvents();
      setEvents(response.data?.events || []);
    } catch (error: any) {
      toast.error('Failed to fetch events');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await eventService.createEvent(
        formData.title,
        formData.startTime,
        formData.endTime,
        formData.status
      );
      toast.success('Event created successfully!');
      setShowModal(false);
      setFormData({ title: '', startTime: '', endTime: '', status: EventStatus.BUSY });
      fetchEvents();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to create event');
    }
  };

  const handleStatusChange = async (eventId: string, newStatus: EventStatus) => {
    try {
      await eventService.updateEvent(eventId, { status: newStatus });
      toast.success('Event status updated!');
      fetchEvents();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update event');
    }
  };

  const handleDeleteEvent = async (eventId: string) => {
    if (!window.confirm('Are you sure you want to delete this event?')) return;

    try {
      await eventService.deleteEvent(eventId);
      toast.success('Event deleted successfully!');
      fetchEvents();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete event');
    }
  };

  const getStatusBadgeClass = (status: EventStatus) => {
    switch (status) {
      case EventStatus.SWAPPABLE:
        return 'badge-swappable';
      case EventStatus.SWAP_PENDING:
        return 'badge-pending';
      default:
        return 'badge-busy';
    }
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
      <div className="dashboard">
        <div className="dashboard-header">
          <h1 className="page-title">📅 My Calendar</h1>
          <button onClick={() => setShowModal(true)} className="btn-create">
            + Create Event
          </button>
        </div>

        {events.length === 0 ? (
          <div className="empty-state">
            <p>No events yet. Create your first event to get started!</p>
          </div>
        ) : (
          <div className="events-grid">
            {events.map((event) => (
              <div key={event._id} className="event-card">
                <div className="event-header">
                  <h3 className="event-title">{event.title}</h3>
                  <span className={`status-badge ${getStatusBadgeClass(event.status)}`}>
                    {event.status}
                  </span>
                </div>
                <div className="event-time">
                  <p>
                    🕐 {format(new Date(event.startTime), 'MMM dd, yyyy HH:mm')} -{' '}
                    {format(new Date(event.endTime), 'HH:mm')}
                  </p>
                </div>
                <div className="event-actions">
                  {event.status === EventStatus.BUSY && (
                    <button
                      onClick={() => handleStatusChange(event._id, EventStatus.SWAPPABLE)}
                      className="btn-action btn-swappable"
                    >
                      Make Swappable
                    </button>
                  )}
                  {event.status === EventStatus.SWAPPABLE && (
                    <button
                      onClick={() => handleStatusChange(event._id, EventStatus.BUSY)}
                      className="btn-action btn-busy"
                    >
                      Mark as Busy
                    </button>
                  )}
                  {event.status !== EventStatus.SWAP_PENDING && (
                    <button
                      onClick={() => handleDeleteEvent(event._id)}
                      className="btn-action btn-delete"
                    >
                      Delete
                    </button>
                  )}
                  {event.status === EventStatus.SWAP_PENDING && (
                    <p className="pending-note">⏳ Swap pending - cannot modify</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {showModal && (
          <div className="modal-overlay" onClick={() => setShowModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <h2 className="modal-title">Create New Event</h2>
              <form onSubmit={handleCreateEvent} className="event-form">
                <div className="form-group">
                  <label className="form-label">Title</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Start Time</label>
                  <input
                    type="datetime-local"
                    className="form-input"
                    value={formData.startTime}
                    onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">End Time</label>
                  <input
                    type="datetime-local"
                    className="form-input"
                    value={formData.endTime}
                    onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select
                    className="form-input"
                    value={formData.status}
                    onChange={(e) =>
                      setFormData({ ...formData, status: e.target.value as EventStatus })
                    }
                  >
                    <option value={EventStatus.BUSY}>Busy</option>
                    <option value={EventStatus.SWAPPABLE}>Swappable</option>
                  </select>
                </div>
                <div className="modal-actions">
                  <button type="button" onClick={() => setShowModal(false)} className="btn-cancel">
                    Cancel
                  </button>
                  <button type="submit" className="btn-submit">
                    Create Event
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Dashboard;

