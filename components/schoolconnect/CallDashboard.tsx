'use client'

import React, { useState, useMemo } from 'react'
import { FiPhone, FiAward, FiClipboard, FiDollarSign, FiAlertTriangle, FiFilter, FiDownload, FiChevronDown, FiChevronUp, FiTrendingUp, FiTrendingDown } from 'react-icons/fi'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { MOCK_CALL_LOGS, MOCK_STATS, QUERY_TYPE_COLORS, STATUS_COLORS } from './types'
import type { QueryType, CallStatus } from './types'

export default function CallDashboard() {
  const [queryTypeFilter, setQueryTypeFilter] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [dateFilter, setDateFilter] = useState('')
  const [expandedRow, setExpandedRow] = useState<string | null>(null)
  const [sortField, setSortField] = useState<'dateTime' | 'duration'>('dateTime')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')

  const filteredLogs = useMemo(() => {
    let logs = [...MOCK_CALL_LOGS]

    if (queryTypeFilter !== 'all') {
      logs = logs.filter((l) => l.queryType === queryTypeFilter)
    }
    if (statusFilter !== 'all') {
      logs = logs.filter((l) => l.status === statusFilter)
    }
    if (dateFilter) {
      logs = logs.filter((l) => l.dateTime.includes(dateFilter))
    }

    logs.sort((a, b) => {
      if (sortField === 'dateTime') {
        return sortDir === 'desc'
          ? b.dateTime.localeCompare(a.dateTime)
          : a.dateTime.localeCompare(b.dateTime)
      }
      return 0
    })

    return logs
  }, [queryTypeFilter, statusFilter, dateFilter, sortField, sortDir])

  const handleSort = (field: 'dateTime' | 'duration') => {
    if (sortField === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortField(field)
      setSortDir('desc')
    }
  }

  const exportCSV = () => {
    const headers = ['Date/Time', 'Caller Number', 'Query Type', 'Duration', 'Status', 'Student Name', 'Student Class']
    const rows = filteredLogs.map((l) => [
      l.dateTime,
      l.callerNumber,
      l.queryType,
      l.duration,
      l.status,
      l.studentName || '',
      l.studentClass || '',
    ])
    const csv = [headers.join(','), ...rows.map((r) => r.map((c) => `"${c}"`).join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `call-logs-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const statCards = [
    { label: 'Total Calls', value: MOCK_STATS.totalCalls, change: MOCK_STATS.totalChange, icon: <FiPhone className="w-5 h-5" />, color: 'bg-primary/10 text-primary' },
    { label: 'Admissions', value: MOCK_STATS.admissions, change: MOCK_STATS.admissionsChange, icon: <FiAward className="w-5 h-5" />, color: 'bg-emerald-100 text-emerald-600' },
    { label: 'Attendance', value: MOCK_STATS.attendance, change: MOCK_STATS.attendanceChange, icon: <FiClipboard className="w-5 h-5" />, color: 'bg-blue-100 text-blue-600' },
    { label: 'Fee Queries', value: MOCK_STATS.fees, change: MOCK_STATS.feesChange, icon: <FiDollarSign className="w-5 h-5" />, color: 'bg-amber-100 text-amber-600' },
    { label: 'Escalations', value: MOCK_STATS.escalations, change: MOCK_STATS.escalationsChange, icon: <FiAlertTriangle className="w-5 h-5" />, color: 'bg-red-100 text-red-600' },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-foreground">Call Dashboard</h2>
          <p className="text-sm text-muted-foreground mt-1">Review past calls, filter by query type, and analyze patterns</p>
        </div>
        <Button variant="outline" className="gap-2" onClick={exportCSV}>
          <FiDownload className="w-4 h-4" />
          Export Logs
        </Button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {statCards.map((stat) => (
          <Card key={stat.label} className="backdrop-blur-[16px] bg-white/[0.75] border border-white/[0.18] shadow-sm">
            <CardContent className="pt-5 pb-4 px-5">
              <div className="flex items-center justify-between mb-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${stat.color}`}>
                  {stat.icon}
                </div>
                <div className={`flex items-center gap-1 text-xs font-medium ${stat.change.startsWith('+') ? 'text-emerald-600' : 'text-red-500'}`}>
                  {stat.change.startsWith('+') ? <FiTrendingUp className="w-3 h-3" /> : <FiTrendingDown className="w-3 h-3" />}
                  {stat.change}
                </div>
              </div>
              <p className="text-2xl font-semibold text-foreground">{stat.value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filter Bar */}
      <Card className="backdrop-blur-[16px] bg-white/[0.75] border border-white/[0.18] shadow-sm">
        <CardContent className="py-4 px-5">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <FiFilter className="w-4 h-4" />
              <span className="font-medium">Filters</span>
            </div>

            <Input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-44"
              placeholder="Filter by date"
            />

            <Select value={queryTypeFilter} onValueChange={setQueryTypeFilter}>
              <SelectTrigger className="w-44">
                <SelectValue placeholder="Query Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="Admissions">Admissions</SelectItem>
                <SelectItem value="Attendance">Attendance</SelectItem>
                <SelectItem value="Fees">Fees</SelectItem>
                <SelectItem value="Progress">Progress</SelectItem>
                <SelectItem value="General">General</SelectItem>
                <SelectItem value="Emergency">Emergency</SelectItem>
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-44">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="Completed">Completed</SelectItem>
                <SelectItem value="Escalated">Escalated</SelectItem>
                <SelectItem value="Missed">Missed</SelectItem>
              </SelectContent>
            </Select>

            {(queryTypeFilter !== 'all' || statusFilter !== 'all' || dateFilter) && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setQueryTypeFilter('all')
                  setStatusFilter('all')
                  setDateFilter('')
                }}
                className="text-muted-foreground"
              >
                Clear Filters
              </Button>
            )}

            <span className="ml-auto text-xs text-muted-foreground">
              {filteredLogs.length} of {MOCK_CALL_LOGS.length} calls
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Call Log Table */}
      <Card className="backdrop-blur-[16px] bg-white/[0.75] border border-white/[0.18] shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold">Call Logs</CardTitle>
        </CardHeader>
        <CardContent className="px-0">
          <ScrollArea className="w-full">
            <div className="min-w-[700px]">
              {/* Table Header */}
              <div className="grid grid-cols-[180px_150px_120px_100px_100px_60px] gap-2 px-5 py-2.5 border-b border-border/50 bg-secondary/30">
                <button className="flex items-center gap-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider text-left" onClick={() => handleSort('dateTime')}>
                  Date/Time
                  {sortField === 'dateTime' && (sortDir === 'desc' ? <FiChevronDown className="w-3 h-3" /> : <FiChevronUp className="w-3 h-3" />)}
                </button>
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Caller</span>
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Type</span>
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Duration</span>
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</span>
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider"></span>
              </div>

              {/* Table Body */}
              {filteredLogs.length === 0 ? (
                <div className="py-12 text-center text-sm text-muted-foreground">
                  No calls match the current filters.
                </div>
              ) : (
                filteredLogs.map((log) => (
                  <div key={log.id}>
                    <div
                      className="grid grid-cols-[180px_150px_120px_100px_100px_60px] gap-2 px-5 py-3 border-b border-border/30 hover:bg-secondary/20 transition-colors cursor-pointer items-center"
                      onClick={() => setExpandedRow(expandedRow === log.id ? null : log.id)}
                    >
                      <span className="text-sm text-foreground">{log.dateTime}</span>
                      <span className="text-sm text-foreground font-mono">{log.callerNumber}</span>
                      <Badge variant="outline" className={`text-xs w-fit ${QUERY_TYPE_COLORS[log.queryType as QueryType] || ''}`}>
                        {log.queryType}
                      </Badge>
                      <span className="text-sm text-foreground tabular-nums">{log.duration}</span>
                      <Badge variant="secondary" className={`text-xs w-fit ${STATUS_COLORS[log.status as CallStatus] || ''}`}>
                        {log.status}
                      </Badge>
                      <div className="flex justify-center">
                        {expandedRow === log.id ? (
                          <FiChevronUp className="w-4 h-4 text-muted-foreground" />
                        ) : (
                          <FiChevronDown className="w-4 h-4 text-muted-foreground" />
                        )}
                      </div>
                    </div>

                    {/* Expanded Transcript */}
                    {expandedRow === log.id && (
                      <div className="px-5 py-4 bg-secondary/10 border-b border-border/30">
                        <div className="space-y-3">
                          {log.studentName && (
                            <div className="flex gap-4 text-xs">
                              <span className="text-muted-foreground">Student: <span className="text-foreground font-medium">{log.studentName}</span></span>
                              {log.studentClass && (
                                <span className="text-muted-foreground">Class: <span className="text-foreground font-medium">{log.studentClass}</span></span>
                              )}
                            </div>
                          )}
                          <div className="bg-white/60 rounded-lg p-4 border border-border/30">
                            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Transcript</p>
                            <div className="space-y-2">
                              {log.transcript.split('\n').map((line, i) => {
                                const isParent = line.startsWith('Parent:')
                                const isAssistant = line.startsWith('Assistant:')
                                const displayText = isParent ? line.slice(8) : isAssistant ? line.slice(11) : line
                                return (
                                  <div key={i} className={`flex gap-2 ${isParent ? '' : ''}`}>
                                    {(isParent || isAssistant) && (
                                      <span className={`text-xs font-semibold shrink-0 w-16 ${isParent ? 'text-blue-600' : 'text-primary'}`}>
                                        {isParent ? 'Parent' : 'Agent'}
                                      </span>
                                    )}
                                    <p className="text-sm text-foreground leading-relaxed">{displayText}</p>
                                  </div>
                                )
                              })}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  )
}
