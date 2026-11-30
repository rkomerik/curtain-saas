import { useState, useEffect } from 'react';
import { reportsService } from '../services';
import {
  SalesReport,
  ProductionReport,
  FinancialReport,
  InventoryReport,
  ReportFilters,
} from '../types';

export const useSalesReport = (filters?: ReportFilters) => {
  const [report, setReport] = useState<SalesReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchReport = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await reportsService.getSalesReport(filters);
      setReport(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [filters?.startDate, filters?.endDate, filters?.customerId]);

  return { report, loading, error, refetch: fetchReport };
};

export const useProductionReport = (filters?: ReportFilters) => {
  const [report, setReport] = useState<ProductionReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchReport = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await reportsService.getProductionReport(filters);
      setReport(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [filters?.startDate, filters?.endDate]);

  return { report, loading, error, refetch: fetchReport };
};

export const useFinancialReport = (filters?: ReportFilters) => {
  const [report, setReport] = useState<FinancialReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchReport = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await reportsService.getFinancialReport(filters);
      setReport(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [filters?.startDate, filters?.endDate]);

  return { report, loading, error, refetch: fetchReport };
};

export const useInventoryReport = () => {
  const [report, setReport] = useState<InventoryReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchReport = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await reportsService.getInventoryReport();
      setReport(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, []);

  return { report, loading, error, refetch: fetchReport };
};
