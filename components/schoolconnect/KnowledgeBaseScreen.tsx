'use client'

import React, { useState } from 'react'
import { FiBookOpen, FiTag } from 'react-icons/fi'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { KnowledgeBaseUpload } from '@/components/KnowledgeBaseUpload'

const RAG_ID = '69a1860800c2d274880f0074'

const CATEGORIES = [
  { name: 'Admissions', color: 'bg-emerald-100 text-emerald-800 border-emerald-200 hover:bg-emerald-200' },
  { name: 'Fees', color: 'bg-amber-100 text-amber-800 border-amber-200 hover:bg-amber-200' },
  { name: 'Policies', color: 'bg-blue-100 text-blue-800 border-blue-200 hover:bg-blue-200' },
  { name: 'Calendar', color: 'bg-purple-100 text-purple-800 border-purple-200 hover:bg-purple-200' },
  { name: 'General', color: 'bg-gray-100 text-gray-800 border-gray-200 hover:bg-gray-200' },
]

export default function KnowledgeBaseScreen() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [uploadStatus, setUploadStatus] = useState<string | null>(null)
  const [deleteStatus, setDeleteStatus] = useState<string | null>(null)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-semibold text-foreground">Knowledge Base</h2>
        <p className="text-sm text-muted-foreground mt-1">Upload and manage school documents to train the voice assistant</p>
      </div>

      {/* Category Tags */}
      <Card className="backdrop-blur-[16px] bg-white/[0.75] border border-white/[0.18] shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <FiTag className="w-4 h-4 text-primary" />
            Document Categories
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <Badge
                key={cat.name}
                variant="outline"
                className={`cursor-pointer py-1.5 px-4 text-sm transition-all duration-200 ${selectedCategory === cat.name ? cat.color + ' border-2 shadow-sm' : 'hover:bg-secondary'}`}
                onClick={() => setSelectedCategory(selectedCategory === cat.name ? null : cat.name)}
              >
                {cat.name}
              </Badge>
            ))}
          </div>
          {selectedCategory && (
            <p className="text-xs text-muted-foreground mt-3">
              Filtering documents by category: <span className="font-medium text-foreground">{selectedCategory}</span>
            </p>
          )}
        </CardContent>
      </Card>

      {/* Upload Status */}
      {uploadStatus && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm">
          {uploadStatus}
        </div>
      )}
      {deleteStatus && (
        <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-700 text-sm">
          {deleteStatus}
        </div>
      )}

      {/* Knowledge Base Upload Component */}
      <Card className="backdrop-blur-[16px] bg-white/[0.75] border border-white/[0.18] shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <FiBookOpen className="w-4 h-4 text-primary" />
            Upload Documents
          </CardTitle>
        </CardHeader>
        <CardContent>
          <KnowledgeBaseUpload
            ragId={RAG_ID}
            onUploadSuccess={(doc) => {
              setUploadStatus(`Document uploaded successfully. ${doc?.documentCount ? `${doc.documentCount} chunks processed.` : ''}`)
              setTimeout(() => setUploadStatus(null), 5000)
            }}
            onDeleteSuccess={(fileName) => {
              setDeleteStatus(`"${fileName}" has been removed from the knowledge base.`)
              setTimeout(() => setDeleteStatus(null), 5000)
            }}
          />
        </CardContent>
      </Card>

      {/* Info Section */}
      <Card className="backdrop-blur-[16px] bg-white/[0.75] border border-white/[0.18] shadow-sm">
        <CardContent className="py-5 px-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-1.5">
              <h4 className="text-sm font-semibold text-foreground">Supported Formats</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                PDF, DOCX, and TXT files. Upload school handbooks, fee structures, admission forms, and policy documents.
              </p>
            </div>
            <div className="space-y-1.5">
              <h4 className="text-sm font-semibold text-foreground">How It Works</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Documents are processed and indexed so the voice assistant can accurately answer parent queries using your school's information.
              </p>
            </div>
            <div className="space-y-1.5">
              <h4 className="text-sm font-semibold text-foreground">Best Practices</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Keep documents up-to-date. Upload the latest fee schedule, academic calendar, and policy documents for accurate responses.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
