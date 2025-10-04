import { useEffect, useRef, useState } from "react"
import { FiUploadCloud } from "react-icons/fi"

export default function SimpleUpload({
  name,
  label,
  register,
  setValue,
  errors,
  video = false,
  viewData = null,
  editData = null,
}) {
  const [selectedFile, setSelectedFile] = useState(null)
  const [previewSource, setPreviewSource] = useState(
    viewData ? viewData : editData ? editData : ""
  )
  const [isDragOver, setIsDragOver] = useState(false)
  const inputRef = useRef(null)

  // Handle file selection
  const handleFileSelect = (file) => {
    if (file) {
      console.log("File selected:", file.name, file.type, file.size)
      
      // Check file size (limit to 100MB for videos)
      const maxSize = video ? 100 * 1024 * 1024 : 10 * 1024 * 1024 // 100MB for videos, 10MB for images
      if (file.size > maxSize) {
        alert(`File size too large. Maximum size is ${video ? '100MB' : '10MB'}`)
        return
      }
      
      setSelectedFile(file)
      
      // Create preview
      const reader = new FileReader()
      reader.onload = (e) => {
        setPreviewSource(e.target.result)
      }
      reader.readAsDataURL(file)
    }
  }

  // Handle input change
  const handleInputChange = (e) => {
    const file = e.target.files[0]
    handleFileSelect(file)
  }

  // Handle drag and drop
  const handleDragOver = (e) => {
    e.preventDefault()
    setIsDragOver(true)
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    setIsDragOver(false)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragOver(false)
    
    const files = e.dataTransfer.files
    if (files.length > 0) {
      const file = files[0]
      // Check file type
      const isValidType = video 
        ? file.type.startsWith('video/')
        : file.type.startsWith('image/')
      
      if (isValidType) {
        handleFileSelect(file)
        // Update the input value
        if (inputRef.current) {
          const dataTransfer = new DataTransfer()
          dataTransfer.items.add(file)
          inputRef.current.files = dataTransfer.files
        }
      } else {
        alert(`Please select a valid ${video ? 'video' : 'image'} file`)
      }
    }
  }

  // Handle click to browse
  const handleClick = () => {
    if (inputRef.current) {
      inputRef.current.click()
    }
  }

  // Register with react-hook-form
  useEffect(() => {
    register(name, { required: true })
  }, [register, name])

  // Set value in form
  useEffect(() => {
    if (selectedFile) {
      setValue(name, selectedFile)
    }
  }, [selectedFile, setValue, name])

  return (
    <div className="flex flex-col space-y-2">
      <label className="text-sm text-richblack-5" htmlFor={name}>
        {label} {!viewData && <sup className="text-pink-200">*</sup>}
      </label>
      
      <div
        className={`${
          isDragOver ? "bg-richblack-600" : "bg-richblack-700"
        } flex min-h-[250px] cursor-pointer items-center justify-center rounded-md border-2 border-dotted border-richblack-500`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleClick}
      >
        <input
          ref={inputRef}
          type="file"
          accept={video ? "video/mp4,video/avi,video/mov,video/wmv,video/flv,video/webm" : "image/*"}
          onChange={handleInputChange}
          className="hidden"
        />
        
        {previewSource ? (
          <div className="flex w-full flex-col p-6">
            {!video ? (
              <img
                src={previewSource}
                alt="Preview"
                className="h-full w-full rounded-md object-cover"
              />
            ) : (
              <video
                src={previewSource}
                controls
                className="h-full w-full rounded-md object-cover"
              />
            )}
            {!viewData && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  setPreviewSource("")
                  setSelectedFile(null)
                  setValue(name, null)
                  if (inputRef.current) {
                    inputRef.current.value = ""
                  }
                }}
                className="mt-3 text-richblack-400 underline"
              >
                Cancel
              </button>
            )}
          </div>
        ) : (
          <div className="flex w-full flex-col items-center p-6">
            <div className="grid aspect-square w-14 place-items-center rounded-full bg-pure-greys-800">
              <FiUploadCloud className="text-2xl text-yellow-50" />
            </div>
            <p className="mt-2 max-w-[200px] text-center text-sm text-richblack-200">
              Drag and drop an {!video ? "image" : "video"}, or click to{" "}
              <span className="font-semibold text-yellow-50">Browse</span> a file
            </p>
            <ul className="mt-10 flex list-disc justify-between space-x-12 text-center text-xs text-richblack-200">
              <li>Aspect ratio 16:9</li>
              <li>Recommended size 1024x576</li>
            </ul>
          </div>
        )}
      </div>
      
      {errors[name] && (
        <span className="ml-2 text-xs tracking-wide text-pink-200">
          {label} is required
        </span>
      )}
    </div>
  )
}
