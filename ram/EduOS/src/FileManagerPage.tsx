import React, { useEffect, useMemo, useState } from "react";
import styled from "styled-components";
import axios from "axios";

type Item = {
  name: string;
  path: string; // relative to BASE_DIR
  isDir: boolean;
  size: number;
  mtime: number;
  ctime: number;
};

type ListResponse = {
  base: string;
  path: string;
  items: Item[];
};

const api = axios.create({ baseURL: "http://localhost:5000/api/file" });

const FileManagerPage: React.FC = () => {
  const [cwd, setCwd] = useState<string>(".");
  const [data, setData] = useState<ListResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>("");
  const [newName, setNewName] = useState("");
  const [newFile, setNewFile] = useState("");
  const [editorPath, setEditorPath] = useState<string>("");
  const [editorContent, setEditorContent] = useState<string>("");
  const [editorLoading, setEditorLoading] = useState(false);
  const [isEditingPath, setIsEditingPath] = useState(false);
  const [pathInput, setPathInput] = useState("");

  // Function to validate if a path is allowed
  const isPathAllowed = (path: string): boolean => {
    if (!path) return true;

    // Normalize path separators
    const normalizedPath = path.replace(/\\/g, '/');
    
    // Define the project root (EduOS directory)
    const projectRoot = 'C:/Users/SHRISTI/OneDrive/Desktop/EduOS'.replace(/\\/g, '/');
    
    // Resolve the full path
    let fullPath: string;
    
    if (normalizedPath.startsWith('/') || /^[a-zA-Z]:/.test(normalizedPath)) {
      // If it's an absolute path
      fullPath = normalizedPath;
    } else {
      // If it's a relative path
      const currentDir = cwd.replace(/\\/g, '/');
      const currentPath = currentDir.endsWith('/') ? currentDir : `${currentDir}/`;
      fullPath = `${currentPath}${normalizedPath}`.replace(/(\/|\\)+/g, '/');
    }
    
    // Resolve '..' and '.' segments
    const segments = fullPath.split('/').filter(Boolean);
    const resolved: string[] = [];
    
    for (const segment of segments) {
      if (segment === '..') {
        if (resolved.length > 0) {
          resolved.pop();
        }
      } else if (segment !== '.') {
        resolved.push(segment);
      }
    }
    
    const resolvedPath = resolved.join('/');
    
    // Allow access to any readable directory
    // Note: The actual file system access will still be limited by the server-side permissions
    return true;
  };

  const fetchList = async (dir = cwd) => {
    try {
      // Validate the path before making the request
      if (!isPathAllowed(dir)) {
        throw new Error('Access to this directory is restricted for security reasons.');
      }
      
      setLoading(true);
      setError("");
      const res = await api.get<ListResponse>("/list", { 
        params: { 
          path: dir,
          // Add a timestamp to prevent caching issues
          _t: Date.now()
        } 
      });
      
      // Update current working directory if the request was successful
      setCwd(dir);
      setData(res.data);
    } catch (e: any) {
      const errorMessage = e?.response?.data?.error || e?.message || "Failed to list directory";
      setError(errorMessage);
      
      // If the path is invalid, reset to the last known good path
      if (errorMessage.includes('sandbox') || errorMessage.includes('restricted')) {
        setPathInput(cwd);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchList("."); }, []);

  const upPath = useMemo(() => {
    if (!data) return null;
    const parts = (data.path || ".").split(/\\|\//).filter(Boolean);
    if (parts.length === 0) return null;
    const parent = parts.slice(0, -1).join("/");
    return parent.length ? parent : ".";
  }, [data]);

  const createFolder = async () => {
    if (!newName.trim()) return;
    await api.post("/mkdir", { path: `${data?.path && data?.path !== "." ? data?.path + "/" : ""}${newName.trim()}` });
    setNewName("");
    fetchList();
  };

  const createFile = async () => {
    if (!newFile.trim()) return;
    const rel = `${data?.path && data?.path !== "." ? data?.path + "/" : ""}${newFile.trim()}`;
    await api.post("/write", { path: rel, content: "" });
    setNewFile("");
    await fetchList();
    openInEditor(rel);
  };

  const openDir = (rel: string) => {
    setCwd(rel);
    fetchList(rel);
  };

  const openInEditor = async (rel: string) => {
    try {
      setEditorLoading(true);
      setEditorPath(rel);
      const res = await api.get<string>("/read", { params: { path: rel } });
      setEditorContent(res.data as any);
    } catch (e: any) {
      setError(e?.response?.data?.error || e?.message || "Failed to open file");
    } finally {
      setEditorLoading(false);
    }
  };

  const saveEditor = async () => {
    if (!editorPath) return;
    try {
      await api.post("/write", { path: editorPath, content: editorContent });
      await fetchList();
    } catch (e: any) {
      setError(e?.response?.data?.error || e?.message || "Failed to save file");
    }
  };

  return (
    <Wrap>
      <Toolbar>
        <strong>Base:</strong> <code>{data?.base || "-"}</code>
        <Divider />
        <strong>Path:</strong>
        {isEditingPath ? (
          <PathInput
            autoFocus
            value={pathInput}
            onChange={(e) => setPathInput(e.target.value)}
            onBlur={() => {
              setIsEditingPath(false);
              if (pathInput) {
                fetchList(pathInput);
              }
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                setIsEditingPath(false);
                if (pathInput) {
                  fetchList(pathInput);
                }
              } else if (e.key === 'Escape') {
                setIsEditingPath(false);
                setPathInput('');
              }
            }}
          />
        ) : (
          <ClickablePath onClick={() => {
            setPathInput(data?.path || '');
            setIsEditingPath(true);
          }}>
            /{data?.path || ""}
          </ClickablePath>
        )}
        <Spacer />
        <DarkBtn onClick={() => fetchList()}>Refresh</DarkBtn>
      </Toolbar>

      <Actions>
        <div>
          <label>New folder</label>
          <DarkInput value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="folder-name" />
          <DarkBtn onClick={createFolder}>Create</DarkBtn>
        </div>
        <div>
          <label>New file</label>
          <DarkInput value={newFile} onChange={(e) => setNewFile(e.target.value)} placeholder="file.txt" />
          <DarkBtn onClick={createFile}>Create</DarkBtn>
        </div>
      </Actions>

      {error && <ErrorMsg>{error}</ErrorMsg>}

      <TwoCol>
        <Pane>
          <List>
          <thead>
            <tr>
              <th>Name</th>
              <th>Type</th>
              <th>Size</th>
              <th>Modified</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan={5}>Loading…</td></tr>
            )}
            {!loading && upPath && (
              <tr>
                <td colSpan={5}>
                  <DarkBtn onClick={() => upPath && openDir(upPath)}>&uarr; Up</DarkBtn>
                </td>
              </tr>
            )}
            {!loading && data?.items?.length === 0 && (
              <tr><td colSpan={5}>Empty</td></tr>
            )}
            {!loading && data?.items?.map((it) => (
              <tr key={it.path}>
                <td>
                  {it.isDir ? (
                    <a href="#" onClick={(e) => { e.preventDefault(); openDir(it.path); }}>{it.name}</a>
                  ) : (
                    <a href="#" onClick={(e) => { e.preventDefault(); openInEditor(it.path); }}>{it.name}</a>
                  )}
                </td>
                <td>{it.isDir ? "Folder" : "File"}</td>
                <td>{it.isDir ? "-" : it.size}</td>
                <td>{new Date(it.mtime).toLocaleString()}</td>
                <td>
                  {!it.isDir && (
                    <small>
                      <a href={`http://localhost:5000/api/file/read?path=${encodeURIComponent(it.path)}`} target="_blank" rel="noreferrer">Open</a>
                    </small>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
          </List>
        </Pane>

        <EditorPane>
          <EditorHeader>
            <strong>Editor</strong>
            <span>{editorPath ? `/${editorPath}` : "No file selected"}</span>
            <Spacer />
            <DarkBtn disabled={!editorPath || editorLoading} onClick={saveEditor}>Save</DarkBtn>
          </EditorHeader>
          <EditorArea
            placeholder="Select a file from the list to view/edit"
            value={editorContent}
            onChange={(e) => setEditorContent(e.target.value)}
            readOnly={!editorPath}
          />
        </EditorPane>
      </TwoCol>
    </Wrap>
  );
};

export default FileManagerPage;

const Wrap = styled.div`
  display: grid;
  gap: 10px;
`;

const Toolbar = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  background: #1f2937;
  color: #f9fafb;
  padding: 10px 14px;
  border-radius: 8px;
  flex-wrap: wrap;
  
  strong {
    color: #e5e7eb;
    font-weight: 500;
  }
  
  code { 
    background: #111827; 
    color: #f9fafb; 
    padding: 2px 6px; 
    border-radius: 4px; 
    font-family: 'Fira Code', 'Courier New', monospace;
    font-size: 0.9em;
  }
`;

const Divider = styled.span`
  width: 1px; height: 20px; background: rgba(255,255,255,0.35);
`;

const Spacer = styled.span`
  flex: 1;
`;

const ClickablePath = styled.code`
  cursor: pointer;
  padding: 2px 6px;
  border-radius: 4px;
  background: #111827;
  color: #f9fafb;
  &:hover {
    text-decoration: underline;
  }
`;

const PathInput = styled.input`
  background: #111827;
  color: #f9fafb;
  border: 1px solid #4b5563;
  border-radius: 4px;
  padding: 2px 6px;
  margin: 0 5px;
  min-width: 300px;
  font-family: monospace;
  transition: border-color 0.2s, box-shadow 0.2s;
  
  &:focus {
    outline: none;
    border-color: #60a5fa;
    box-shadow: 0 0 0 1px #60a5fa;
  }
  
  &:invalid {
    border-color: #f87171;
    box-shadow: 0 0 0 1px #f87171;
  }
`;

const Actions = styled.div`
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
  > div { display: flex; gap: 6px; align-items: center; }
`;

const DarkInput = styled.input`
  padding: 8px 10px;
  border: 1px solid #374151;
  border-radius: 6px;
  background: #111827;
  color: #f9fafb;
`;

const DarkBtn = styled.button`
  background: #4b5563;
  color: white;
  border: none;
  padding: 5px 12px;
  border-radius: 4px;
  cursor: pointer;
  white-space: nowrap;
  &:hover { background: #374151; }
  &:disabled { opacity: 0.6; cursor: not-allowed; }
`;

const Pane = styled.div`
  background: #fff;
  border-radius: 12px;
  padding: 10px;
`;

const List = styled.table`
  width: 100%;
  border-collapse: collapse;
  color: #000000;
  thead th {
    text-align: left;
    padding: 8px;
    background: #f0f0f0;
    color: #000000;
  }
  tbody td {
    padding: 8px;
    border-top: 1px solid #eee;
    color: #000000;
  }
  a {
    color: #0366d6;
    text-decoration: none;
    &:hover {
      text-decoration: underline;
    }
  }
  small {
    color: #000000;
  }
`;

const TwoCol = styled.div`
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  gap: 12px;
`;

const EditorPane = styled.div`
  background: #fff;
  border-radius: 12px;
  padding: 10px;
  display: flex;
  flex-direction: column;
  min-height: 340px;
`;

const EditorHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 6px;
`;

const EditorArea = styled.textarea`
  flex: 1;
  border: 1px solid #374151;
  border-radius: 8px;
  padding: 10px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
  background: #111827;
  color: #f9fafb;
`;

const ErrorMsg = styled.div`
  color: #b91c1c; font-weight: 700;
`;
