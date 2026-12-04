import React, { useState } from 'react';
import { ChevronDown, HelpCircle, Mail } from 'lucide-react';
import { DashboardLayout } from '../../../shared/layout/DashboardLayout';
import { Card } from '../../../shared/ui/Card';

const FAQ_ITEMS = [
  {
    q: 'Como confirmar presença usando o QR Code do evento?',
    a: 'Abra a câmera do celular ou acesse a opção Check-in no menu do Discente, faça login caso solicitado e confirme seus dados institucionais.',
  },
  {
    q: 'Quando o certificado fica disponível para download?',
    a: 'Logo após o docente ou administrador registrar sua presença e acionar a emissão de certificados para o evento.',
  },
  {
    q: 'Como validar a autenticidade de um certificado?',
    a: 'Utilize o código alfanumérico impresso no documento na área de validação de certificados no portal do discente.',
  },
  {
    q: 'Posso cancelar uma inscrição confirmada?',
    a: 'Sim. Em Minhas Inscrições, selecione o evento desejado e clique em Cancelar para liberar sua vaga automaticamente.',
  },
];

export const HelpPage: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <DashboardLayout
      title="Central de Ajuda"
      subtitle="Perguntas frequentes sobre eventos, check-in e certificados do SGE-IFCE"
    >
      <div className="max-w-3xl mx-auto space-y-6">
        <Card className="space-y-3 text-left">
          <div className="flex items-center gap-2 text-base font-bold text-gray-900">
            <HelpCircle className="w-5 h-5 text-[#006A38]" aria-hidden="true" />
            <h2>Dúvidas frequentes</h2>
          </div>

          <div className="divide-y divide-gray-100">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={item.q} className="py-2">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="w-full min-h-[44px] flex items-center justify-between gap-3 py-2 text-left text-sm font-bold text-gray-900 hover:text-[#006A38] cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 flex-shrink-0 transition-transform ${
                        isOpen ? 'rotate-180 text-[#006A38]' : 'text-gray-400'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <p className="pb-3 text-xs sm:text-sm text-gray-600 leading-relaxed">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </Card>

        <Card padding="sm" className="flex items-center gap-4 text-left">
          <div className="w-11 h-11 rounded-2xl bg-[#C9EEB4] text-[#004D26] flex items-center justify-center flex-shrink-0">
            <Mail className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-900">Suporte Institucional — Campus Cedro</p>
            <p className="text-xs text-gray-600">
              Para ajustes de matrícula, SIAPE ou acesso administrativo, procure a Coordenação de Extensão.
            </p>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
};
