import { useState, useEffect } from 'react';
import { quotationsService } from '../services';
import { Quotation, CreateQuotationRequest, UpdateQuotationStatusRequest } from '../types';

export const useQuotations = () => {
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchQuotations = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await quotationsService.getAll();
      setQuotations(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuotations();
  }, []);

  return { quotations, loading, error, refetch: fetchQuotations };
};

export const useQuotation = (id: number) => {
  const [quotation, setQuotation] = useState<Quotation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchQuotation = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await quotationsService.getById(id);
        setQuotation(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchQuotation();
  }, [id]);

  return { quotation, loading, error };
};

export const useQuotationMutations = () => {
  const [loading, setLoading] = useState(false);

  const createQuotation = async (data: CreateQuotationRequest) => {
    setLoading(true);
    try {
      return await quotationsService.create(data);
    } finally {
      setLoading(false);
    }
  };

  const updateQuotationStatus = async (id: number, data: UpdateQuotationStatusRequest) => {
    setLoading(true);
    try {
      return await quotationsService.updateStatus(id, data);
    } finally {
      setLoading(false);
    }
  };

  const deleteQuotation = async (id: number) => {
    setLoading(true);
    try {
      await quotationsService.delete(id);
    } finally {
      setLoading(false);
    }
  };

  return { createQuotation, updateQuotationStatus, deleteQuotation, loading };
};
