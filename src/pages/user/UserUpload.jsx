import { useState, useRef, useCallback } from 'react'
import { useAuth, logActivity } from '../../context/AuthContext'

export default function UserUpload() {
  const { user } = useAuth()
  const [files, setFiles]       = useState([])
  const [dragging, setDragging] = useState(false)
  const inputRef                = useRef()

  const addFiles = useCallback(newFiles => {
    const mapped = [...newFiles].map(f => ({
      id: Math.random().toString(36).slice(2),
      name: f.name, size: (f.size/1024).toFixed(1)+' KB',
      ext: f.name.split('.').pop().toLowerCase(), status:'queued', progress:0,
    }))
    setFiles(p => [...p, ...mapped])
    mapped.forEach(item => {
      logActivity(user.id, user.name, 'FILE_UPLOAD', item.name)
      let progress = 0
      const iv = setInterval(() => {
        progress += Math.random()*18+8
        if (progress >= 100) {
          clearInterval(iv)
          setFiles(p => p.map(f => f.id===item.id ? {...f,status:'done',progress:100} : f))
        } else {
          setFiles(p => p.map(f => f.id===item.id ? {...f,status:'parsing',progress:Math.round(progress)} : f))
        }
      }, 300)
    })
  }, [user])

  const onDrop = e => { e.preventDefault(); setDragging(false); addFiles(e.dataTransfer.files) }
  const doneCount = files.filter(f=>f.status==='done').length

  const extColor = { pdf:'#ef4444', xlsx:'#10b981', xls:'#10b981', csv:'#3b82f6' }

  return (
    <div className="page-wrap">
      <div className="page-header">
        <div><h1 className="page-title">Upload statements</h1><p className="page-sub">Upload your bank statements for analysis — only you can see your files</p></div>
        {doneCount>0 && <button className="btn-primary"><i className="ti ti-arrows-right"/> View smart sort</button>}
      </div>

      <div className={`drop-zone${dragging?' dragging':''}`}
        onDragOver={e=>{e.preventDefault();setDragging(true)}} onDragLeave={()=>setDragging(false)}
        onDrop={onDrop} onClick={()=>inputRef.current.click()}>
        <input ref={inputRef} type="file" multiple hidden accept=".pdf,.xlsx,.xls,.csv"
          onChange={e=>addFiles(e.target.files)}/>
        <div className="drop-icon"><i className="ti ti-cloud-upload"/></div>
        <div className="drop-title">{dragging?'Release to upload':'Drop files here or click to browse'}</div>
        <div className="drop-sub">PDF · XLSX · CSV · Max 50 MB</div>
        <div className="drop-types">
          <span className="type-chip pdf"><i className="ti ti-file-type-pdf"/> PDF</span>
          <span className="type-chip xls"><i className="ti ti-file-type-xls"/> Excel</span>
          <span className="type-chip csv"><i className="ti ti-file-spreadsheet"/> CSV</span>
        </div>
      </div>

      {files.length>0 && (
        <div className="ft-card">
          <div className="ft-card-header"><span className="ft-card-title">Your uploads</span><span className="ft-card-meta">{doneCount}/{files.length} parsed</span></div>
          {files.map(f=>(
            <div key={f.id} className="file-row">
              <div className="file-icon-wrap"><i className={`ti ti-file`} style={{fontSize:20,color:extColor[f.ext]||'#94a3b8'}}/></div>
              <div className="file-info">
                <div className="file-name">{f.name}</div>
                <div className="file-size">{f.size}</div>
                {f.status==='parsing' && <div className="file-bar-track"><div className="file-bar-fill" style={{width:f.progress+'%'}}/></div>}
              </div>
              <span className={`up-status status-${f.status}`}>{f.status==='queued'?'Queued':f.status==='parsing'?'Parsing…':f.status==='done'?'Done':'Error'}</span>
            </div>
          ))}
        </div>
      )}

      <div className="user-privacy-note ft-card">
        <i className="ti ti-lock" style={{fontSize:18,color:'var(--accent-blue)',flexShrink:0}}/>
        <div>
          <div style={{fontSize:13,fontWeight:600,marginBottom:3}}>Your files are private</div>
          <div style={{fontSize:12,color:'var(--text-secondary)',lineHeight:1.6}}>
            Only you can see the statements you upload and the reports generated from them.
            Admins can see that an upload occurred, but cannot access your file contents.
          </div>
        </div>
      </div>
    </div>
  )
}
