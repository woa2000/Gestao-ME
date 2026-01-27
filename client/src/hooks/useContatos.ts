import { useState, useCallback } from 'react';
import { contatosApi } from '@/services/contatosApi';
import type { Contato, CreateContatoRequest, UpdateContatoRequest } from '@/types/contato.types';

export function useContatos() {
  const [contatos, setContatos] = useState<Contato[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchContatos = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await contatosApi.getAll();
      setContatos(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar contatos');
    } finally {
      setLoading(false);
    }
  }, []);

  const createContato = useCallback(async (data: CreateContatoRequest): Promise<Contato | null> => {
    setLoading(true);
    setError(null);
    try {
      const newContato = await contatosApi.create(data);
      setContatos(prev => [...prev, newContato]);
      return newContato;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao criar contato');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateContato = useCallback(async (id: string, data: UpdateContatoRequest): Promise<Contato | null> => {
    setLoading(true);
    setError(null);
    try {
      const updated = await contatosApi.update(id, data);
      setContatos(prev => prev.map(c => c.id === id ? updated : c));
      return updated;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao atualizar contato');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteContato = useCallback(async (id: string): Promise<boolean> => {
    setLoading(true);
    setError(null);
    try {
      await contatosApi.delete(id);
      setContatos(prev => prev.filter(c => c.id !== id));
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao excluir contato');
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchAddressByCep = useCallback(async (cep: string) => {
    return contatosApi.fetchAddressByCep(cep);
  }, []);

  return {
    contatos,
    loading,
    error,
    fetchContatos,
    createContato,
    updateContato,
    deleteContato,
    fetchAddressByCep,
  };
}
