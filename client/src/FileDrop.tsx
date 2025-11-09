import React, { useState } from "react";

interface FileDropProps {
  onFileDrop: (file: File) => void;
}

const FileDrop: React.FC<FileDropProps> = ({ onFileDrop }) => {
  const [dragging, setDragging] = useState(false);

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const files = Array.from(e.dataTransfer.files);
    files.forEach((file) => onFileDrop(file));
  };

  return (
    <div
      className={`file-drop ${dragging ? "dragging" : ""}`}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      style={{
        border: "2px dashed #aaa",
        padding: "20px",
        marginTop: "20px",
        textAlign: "center",
      }}
    >
      <p>📂 Drag & drop files here</p>
    </div>
  );
};

export default FileDrop;
