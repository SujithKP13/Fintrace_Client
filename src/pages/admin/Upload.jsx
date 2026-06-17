import { useState, useRef, useCallback } from 'react'

const ACCEPTED = ['.pdf', '.xlsx', '.xls', '.csv']

function FileIcon({ ext }) {
  const map = {
    pdf:  { icon: 'ti-file-type-pdf', color: '#ef4444' },
    xlsx: { icon: 'ti-file-type-xls', color: '#10b981' },
    xls:  { icon: 'ti-file-type-xls', color: '#10b981' },
    csv:  { icon: 'ti-file-spreadsheet', color: '#3b82f6' },
  }
  const cfg = map[ext] || { icon: 'ti-file', color: '#94a3b8' }
  return <i className={`ti ${cfg.icon}`} style={{ color: cfg.color, fontSize: 22 }} />
}

function StatusBadge({ status }) {
  const cfg = {
    queued:   { label: 'Queued',   cls: 'status-queued'   },
    parsing:  { label: 'Parsing…', cls: 'status-parsing'  },
    done:     { label: 'Done',     cls: 'status-done'      },
    error:    { label: 'Error',    cls: 'status-error'     },
  }
  const c = cfg[status]
  return <span className={`up-status ${c.cls}`}>{c.label}</span>
}

export default function Upload() {
  const [files, setFiles]       = useState([])
  const [dragging, setDragging] = useState(false)
  const inputRef                = useRef()

  const addFiles = useCallback(newFiles => {
    const mapped = [...newFiles].map(f => ({
      id:   Math.random().toString(36).slice(2),
      file: f,
      name: f.name,
      size: (f.size / 1024).toFixed(1) + ' KB',
      ext:  f.name.split('.').pop().toLowerCase(),
      status: 'queued',
      progress: 0,
    }))
    setFiles(p => [...p, ...mapped])

    // Simulate parse progress per file
    mapped.forEach(item => {
      let progress = 0
      const interval = setInterval(() => {
        progress += Math.random() * 18 + 8
        if (progress >= 100) {
          progress = 100
          clearInterval(interval)
          setFiles(p => p.map(f => f.id === item.id ? { ...f, status: 'done', progress: 100 } : f))
        } else {
          setFiles(p => p.map(f => f.id === item.id ? { ...f, status: 'parsing', progress: Math.round(progress) } : f))
        }
      }, 300)
    })
  }, [])

  const onDrop = e => {
    e.preventDefault(); setDragging(false)
    addFiles(e.dataTransfer.files)
  }

  const removeFile = id => setFiles(p => p.filter(f => f.id !== id))
  const doneCount  = files.filter(f => f.status === 'done').length

  return (
    <div className="page-wrap">
      <div className="page-header">
        <div>
          <h1 className="page-title">Upload statements</h1>
          <p className="page-sub">Upload bank statements in PDF, Excel, or CSV format for analysis</p>
        </div>
        {doneCount > 0 && (
          <button className="btn-primary">
            <i className="ti ti-arrows-right" /> Proceed to sort
          </button>
        )}
      </div>

      {/* Drop zone */}
      <div
        className={`drop-zone${dragging ? ' dragging' : ''}`}
        onDragOver={e => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current.click()}
      >
        <input
          ref={inputRef} type="file" multiple hidden
          accept={ACCEPTED.join(',')}
          onChange={e => addFiles(e.target.files)}
        />
        <div className="drop-icon">
          <i className="ti ti-cloud-upload" />
        </div>
        <div className="drop-title">
          {dragging ? 'Release to upload' : 'Drop files here or click to browse'}
        </div>
        <div className="drop-sub">Supports PDF, XLSX, XLS, CSV · Max 50 MB per file</div>
        <div className="drop-types">
          <span className="type-chip pdf"><i className="ti ti-file-type-pdf" /> PDF</span>
          <span className="type-chip xls"><i className="ti ti-file-type-xls" /> Excel</span>
          <span className="type-chip csv"><i className="ti ti-file-spreadsheet" /> CSV</span>
        </div>
      </div>

      {/* File list */}
      {files.length > 0 && (
        <div className="ft-card">
          <div className="ft-card-header">
            <span className="ft-card-title">Uploaded files</span>
            <span className="ft-card-meta">{doneCount}/{files.length} parsed</span>
          </div>
          <div style={{ padding: 0 }}>
            {files.map(f => (
              <div key={f.id} className="file-row">
                <div className="file-icon-wrap"><FileIcon ext={f.ext} /></div>
                <div className="file-info">
                  <div className="file-name">{f.name}</div>
                  <div className="file-size">{f.size}</div>
                  {f.status === 'parsing' && (
                    <div className="file-bar-track">
                      <div className="file-bar-fill" style={{ width: f.progress + '%' }} />
                    </div>
                  )}
                </div>
                <StatusBadge status={f.status} />
                <button className="file-remove" onClick={() => removeFile(f.id)} aria-label="Remove">
                  <i className="ti ti-x" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Instructions */}
      <div className="up-info-grid">
        {[
          { icon: 'ti-file-type-pdf', color: '#ef4444', title: 'PDF statements', body: 'Scanned or digital bank statements. OCR is applied automatically to extract transaction rows.' },
          { icon: 'ti-file-type-xls', color: '#10b981', title: 'Excel / XLSX',   body: 'Export directly from your bank portal. Columns are auto-detected for Date, Description, Debit, Credit.' },
          { icon: 'ti-file-spreadsheet', color: '#3b82f6', title: 'CSV files',    body: 'Raw comma-separated exports. Headers are mapped automatically to the standard transaction schema.' },
        ].map((c, i) => (
          <div key={i} className="ft-card up-info-card">
            <i className={`ti ${c.icon}`} style={{ fontSize: 24, color: c.color, marginBottom: 10 }} />
            <div className="up-info-title">{c.title}</div>
            <div className="up-info-body">{c.body}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
