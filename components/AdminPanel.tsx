
import React, { useState } from 'react';
import { Check, X, CreditCard, Clock, AlertCircle, TrendingDown, Copy } from 'lucide-react';
import { WithdrawRequest } from '../types';
import { supabase } from '../supabaseClient';

interface AdminPanelProps {
  requests: WithdrawRequest[];
  onUpdate: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ requests, onUpdate }) => {
  const [processingId, setProcessingId] = useState<number | null>(null);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const handleAction = async (id: number, status: 'approved' | 'denied') => {
    setProcessingId(id);
    try {
      const { error } = await supabase
        .from('withdraw_requests')
        .update({ status })
        .eq('id', id);

      if (error) throw error;
      onUpdate();
    } catch (err) {
      console.error("Erro ao atualizar saque:", err);
      alert("Erro ao processar ação.");
    } finally {
      setProcessingId(null);
    }
  };

  const copyToClipboard = (text: string, id: number) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const totalPending = requests.reduce((acc, curr) => acc + curr.amount, 0);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white/5 border border-white/10 rounded-3xl p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
            <Clock size={48} className="text-emerald-400" />
          </div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500 block mb-2">Solicitações Pendentes</span>
          <p className="text-4xl font-black text-white">{requests.length}</p>
        </div>
        
        <div className="bg-white/5 border border-white/10 rounded-3xl p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
            <TrendingDown size={48} className="text-red-400" />
          </div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500 block mb-2">Volume Total em Rus</span>
          <p className="text-4xl font-black text-emerald-500">
            {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalPending)}
          </p>
        </div>

        <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-3xl p-6 flex flex-col justify-center">
          <p className="text-xs text-emerald-400/80 font-medium leading-relaxed">
            Mantenha o controle do fluxo de caixa aprovando ou negando as solicitações de saque da elite BRz.
          </p>
        </div>
      </div>

      <div className="bg-white/5 border border-white/10 rounded-[2rem] overflow-hidden">
        <div className="px-8 py-6 border-b border-white/5 bg-white/[0.02] flex items-center justify-between">
          <h3 className="text-lg font-black uppercase tracking-tighter text-white italic">Fila de Processamento</h3>
          <span className="px-3 py-1 rounded-full bg-yellow-500/10 border border-yellow-500/20 text-[10px] font-black uppercase text-yellow-500 tracking-widest animate-pulse">
            Aguardando Ação
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-white/5 text-[10px] font-black uppercase tracking-widest text-slate-500">
                <th className="px-8 py-5">ID</th>
                <th className="px-8 py-5">Chave PIX</th>
                <th className="px-8 py-5">Valor (Rus)</th>
                <th className="px-8 py-5 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {requests.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-8 py-20 text-center">
                    <div className="flex flex-col items-center gap-4 opacity-30">
                      <AlertCircle size={48} />
                      <p className="text-xs uppercase tracking-widest font-bold">Nenhum saque pendente no momento</p>
                    </div>
                  </td>
                </tr>
              ) : (
                requests.map((req) => (
                  <tr key={req.id} className="hover:bg-white/[0.02] transition-colors group">
                    <td className="px-8 py-6">
                      <span className="font-mono text-slate-400 text-sm">#{req.id}</span>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-lg bg-white/5 flex items-center justify-center text-slate-500 shrink-0">
                          <CreditCard size={14} />
                        </div>
                        <div className="flex items-center gap-2 overflow-hidden">
                          <span className="text-sm font-semibold text-white tracking-tight truncate max-w-[150px] md:max-w-none">
                            {req.pix_key}
                          </span>
                          <button
                            onClick={() => copyToClipboard(req.pix_key, req.id)}
                            className={`p-1.5 rounded-lg transition-all flex items-center justify-center shrink-0 ${
                              copiedId === req.id 
                              ? 'bg-emerald-500/20 text-emerald-400 shadow-lg shadow-emerald-500/10' 
                              : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
                            }`}
                            title="Copiar Chave PIX"
                          >
                            {copiedId === req.id ? <Check size={14} /> : <Copy size={14} />}
                          </button>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className="text-lg font-black text-emerald-500">
                        {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(req.amount)}
                      </span>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          disabled={processingId === req.id}
                          onClick={() => handleAction(req.id, 'denied')}
                          className="h-10 w-10 rounded-xl bg-red-500/10 text-red-500 border border-red-500/20 hover:bg-red-500 hover:text-white transition-all flex items-center justify-center disabled:opacity-50"
                          title="Recusar"
                        >
                          <X size={18} />
                        </button>
                        <button
                          disabled={processingId === req.id}
                          onClick={() => handleAction(req.id, 'approved')}
                          className="h-10 px-6 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500 hover:text-white transition-all flex items-center gap-2 text-xs font-black uppercase tracking-widest disabled:opacity-50"
                          title="Aprovar"
                        >
                          <Check size={18} /> Aprovar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
