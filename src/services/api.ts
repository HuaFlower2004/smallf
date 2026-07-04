/**
 * API 服务层
 * 封装所有与 Flask 后端的 fetch 通信
 *
 * 扩展方式：
 * - 如需指向其他后端地址，修改 VITE_API_BASE_URL 环境变量即可
 * - 开发时 Vite proxy 自动将 /api 转发到 localhost:5000，无需修改此文件
 */

const API_BASE = import.meta.env.VITE_API_BASE_URL || ''

async function request<T>(path: string, params?: Record<string, string | number>): Promise<T | null> {
  try {
    const url = new URL(`${API_BASE}${path}`, window.location.origin)
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') {
          url.searchParams.set(k, String(v))
        }
      })
    }
    const res = await fetch(url.toString())
    if (!res.ok) {
      console.error(`API ${path} failed: ${res.status} ${res.statusText}`)
      return null
    }
    return await res.json()
  } catch (e) {
    console.error(`API ${path} error:`, e)
    return null
  }
}

async function fetchText(path: string): Promise<string | null> {
  try {
    const url = new URL(`${API_BASE}${path}`, window.location.origin)
    const res = await fetch(url.toString())
    if (!res.ok) return null
    return await res.text()
  } catch (e) {
    console.error(`API ${path} error:`, e)
    return null
  }
}

import type {
  ApiSummary,
  ApiRiskItem,
  ApiModelCompare,
  ApiFeatureImportance,
  ApiCounterfactualItem,
  ApiProblemSetProfile,
  ApiInterventionStrategy,
  ApiFilterOptions,
  ApiStudentsResponse,
  ApiStudentDetail,
  ApiKnowledgeGraph,
  ApiReportInfo,
  ApiSearchResult,
} from '../types/api'

// ── 总览 ──
export function fetchSummary() {
  return request<ApiSummary>('/api/summary')
}

export function fetchModelComparison() {
  return request<ApiModelCompare[]>('/api/model-comparison')
}

export function fetchPerSetAuc() {
  return request<Record<string, unknown>[]>('/api/per-set-auc')
}

// ── 聚合数据 ──
export function fetchRiskDistribution() {
  return request<ApiRiskItem[]>('/api/risk-distribution')
}

export function fetchFeatureImportance() {
  return request<ApiFeatureImportance[]>('/api/feature-importance')
}

export function fetchCounterfactual() {
  return request<ApiCounterfactualItem[]>('/api/counterfactual-matrix')
}

export function fetchProblemSetProfiles() {
  return request<ApiProblemSetProfile[]>('/api/problem-set-profiles')
}

export function fetchInterventionStrategies() {
  return request<ApiInterventionStrategy[]>('/api/intervention-strategies')
}

// ── 筛选选项 ──
export function fetchFilterOptions() {
  return request<ApiFilterOptions>('/api/filter-options')
}

// ── 学生 ──
export interface StudentsQuery {
  risk_type?: string
  cluster?: string
  primary_set?: string
  severity?: string
  search?: string
  sort?: string
  order?: string
  page?: number
  limit?: number
}

export function fetchStudents(query: StudentsQuery = {}) {
  // Build query params manually to ensure proper encoding
  const params = new URLSearchParams()
  if (query.risk_type) params.set('risk_type', query.risk_type)
  if (query.cluster) params.set('cluster', query.cluster)
  if (query.primary_set) params.set('primary_set', query.primary_set)
  if (query.severity) params.set('severity', query.severity)
  if (query.search) params.set('search', query.search)
  params.set('sort', query.sort || 'n_high_risk_sets')
  params.set('order', query.order || 'desc')
  params.set('page', String(query.page || 1))
  params.set('limit', String(query.limit || 20))
  return request<ApiStudentsResponse>(`/api/students?${params.toString()}`)
}

export function fetchStudentDetail(userId: string) {
  return request<ApiStudentDetail>(`/api/students/${userId}`)
}

// ── 知识图谱 ──
export function fetchKnowledgeGraph(focusStudent?: string) {
  const params: Record<string, string | number> | undefined = focusStudent
    ? { focus_student: focusStudent, depth: 2 }
    : undefined
  return request<ApiKnowledgeGraph>('/api/knowledge-graph', params)
}

// ── 搜索 ──
export function fetchSearch(q: string) {
  return request<ApiSearchResult>('/api/search', { q })
}

// ── 报告 ──
export function fetchReports() {
  return request<ApiReportInfo[]>('/api/reports')
}

export function fetchReportContent(name: string) {
  return fetchText(`/api/reports/${name}/content`)
}
