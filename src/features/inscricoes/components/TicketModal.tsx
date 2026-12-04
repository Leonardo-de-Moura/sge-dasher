import React from 'react';
import { Modal } from '../../../shared/ui/Modal';
import { TicketCard, type TicketData } from './TicketCard';

interface TicketModalProps {
  isOpen: boolean;
  onClose: () => void;
  ticket: TicketData | null;
}

export const TicketModal: React.FC<TicketModalProps> = ({ isOpen, onClose, ticket }) => {
  if (!ticket) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Comprovante de Inscrição"
      maxWidthClass="max-w-3xl"
    >
      <TicketCard ticket={ticket} notchColor="#ffffff" />
    </Modal>
  );
};
