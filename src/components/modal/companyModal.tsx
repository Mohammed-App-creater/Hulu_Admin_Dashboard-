import React, { useState, useEffect } from 'react';
import { CreateCompanyForm, EditCompanyForm } from '@/types';
import { toast } from 'sonner';
import { getToken } from '@/lib/Token';

const API_BASE = import.meta.env.VITE_API_URL;

interface CompanyRegisterModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (data: CreateCompanyForm | EditCompanyForm) => void;
  isCreating: boolean;
  mode: 'register' | 'edit';
  initialData?: Partial<EditCompanyForm>;
}

const CompanyRegisterModal: React.FC<CompanyRegisterModalProps> = ({
  visible,
  onClose,
  onSubmit,
  isCreating,
  mode,
  initialData = {},
}) => {
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    password: '',
    location: '',
    businessLocation: '',
  });

  const [companyLogoFile, setCompanyLogoFile] = useState<File | null>(null);
  const [verificationFiles, setVerificationFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number>(0);

  const token = getToken();

  // Pre-fill form when editing
  useEffect(() => {
    if (mode === 'edit' && initialData) {
      setFormData((prev) => ({
        ...prev,
        businessLocation: initialData.businessLocation || '',
      }));
    }
  }, [mode, initialData]);

  if (!visible) return null;

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    if (e.target.name === 'companyLogo') {
      setCompanyLogoFile(e.target.files[0]);
    } else if (e.target.name === 'verificationDocuments') {
      setVerificationFiles(Array.from(e.target.files));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || isCreating) return;

    try {
      setLoading(true);
      setUploadProgress(0);

      // Upload company logo
      let uploadedLogoUrl = initialData.companyLogo || '';
      if (companyLogoFile) {
        const logoFormData = new FormData();
        logoFormData.append('file', companyLogoFile);

        const res = await fetch(`${API_BASE}/api/storage/profile-picture`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: logoFormData,
        });

        if (!res.ok) {
          const errorData = await res.json();
          toast.error(errorData.message || 'Logo upload failed');
          return;
        }

        const result = await res.json();
        uploadedLogoUrl = result.url;
      }

      // Upload verification documents
      const uploadedDocsUrls: string[] = [];
      for (let i = 0; i < verificationFiles.length; i++) {
        const file = verificationFiles[i];
        const docFormData = new FormData();
        docFormData.append('file', file);

        const res = await fetch(`${API_BASE}/api/storage/company/documents`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: docFormData,
        });

        if (!res.ok) {
          const errorData = await res.json();
          toast.error(errorData.message || 'Document upload failed');
          return;
        }

        const result = await res.json();
        uploadedDocsUrls.push(result.url);
        setUploadProgress(
          Math.round(((i + 1) / verificationFiles.length) * 100)
        );
      }

      // Final payload
      const payload: CreateCompanyForm | EditCompanyForm =
        mode === 'register'
          ? {
              ...formData,
              companyLogo: uploadedLogoUrl,
              verificationDocuments: uploadedDocsUrls,
            }
          : {
              businessLocation: formData.businessLocation,
              companyLogo: uploadedLogoUrl,
              verificationDocuments: uploadedDocsUrls,
            };

      onSubmit(payload);
    } catch (error) {
      console.error(error);
      toast.error(error instanceof Error ? error.message : 'Upload failed');
    } finally {
      setLoading(false);
      setUploadProgress(0);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl p-6 m-2">
        {/* Header */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">
            {mode === 'register' ? 'Register Company' : 'Edit Company'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            ✕
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          {mode === 'register' ? (
            // Register mode: 2-column grid
            <div className="grid grid-cols-1 sm:grid-cols-2 sm:gap-5">
              <InputField
                label="Full Name"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                required
              />
              <InputField
                label="Phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                required
              />
              <InputField
                label="Email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
              <InputField
                label="Password"
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
              />
              <InputField
                label="Location"
                name="location"
                value={formData.location}
                onChange={handleChange}
              />
              <InputField
                label="Business Location"
                name="businessLocation"
                value={formData.businessLocation}
                onChange={handleChange}
              />

              <FileUpload
                label="Company Logo"
                name="companyLogo"
                file={companyLogoFile}
                onChange={handleFileChange}
              />

              <FileUpload
                label="Verification Documents"
                name="verificationDocuments"
                multiple
                files={verificationFiles}
                onChange={handleFileChange}
                progress={uploadProgress}
              />
            </div>
          ) : (
            // Edit mode: stacked layout
            <div className="flex flex-col gap-5">
              <InputField
                label="Business Location"
                name="businessLocation"
                value={formData.businessLocation}
                onChange={handleChange}
              />
              <div className="flex gap-2">
                <FileUpload
                  label="Company Logo"
                  name="companyLogo"
                  file={companyLogoFile}
                  onChange={handleFileChange}
                />
                <FileUpload
                  label="Verification Documents"
                  name="verificationDocuments"
                  multiple
                  files={verificationFiles}
                  onChange={handleFileChange}
                  progress={uploadProgress}
                />
              </div>
            </div>
          )}

          {/* Buttons */}
          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-md border border-gray-300 text-gray-700 hover:bg-gray-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-md bg-black text-white font-medium hover:bg-gray-900"
              disabled={isCreating || loading}
            >
              {loading || isCreating
                ? mode === 'register'
                  ? 'Creating...'
                  : 'Saving...'
                : mode === 'register'
                ? 'Create Company'
                : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Small reusable components
const InputField = ({
  label,
  name,
  value,
  onChange,
  required = false,
  type = 'text',
}: any) => (
  <div>
    <label className="block text-sm font-medium mb-1">{label}</label>
    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      className="w-full rounded-md border border-gray-300 bg-gray-50 p-2.5 focus:border-black focus:ring-1 focus:ring-black"
      required={required}
    />
  </div>
);

export const FileUpload = ({
  label,
  name,
  onChange,
  file,
  files,
  multiple,
  progress,
}: any) => (
  <div className="min-w-1/2">
    <label className="block text-sm font-medium mb-2">{label}</label>
    <div className="flex items-center justify-center w-full">
      <label
        htmlFor={name}
        className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-600 rounded-xl cursor-pointer hover:bg-gray-200 transition"
      >
        <p className="text-sm text-gray-700 font-semibold">
          Click to upload or drag & drop
        </p>
      </label>
      <input
        id={name}
        type="file"
        name={name}
        multiple={multiple}
        onChange={onChange}
        className="hidden"
      />
    </div>
    {file && (
      <p className="mt-2 text-sm text-gray-700">Selected: {file.name}</p>
    )}
    {files?.length > 0 && (
      <ul className="mt-2 text-sm text-gray-700 list-disc pl-5">
        {files.map((f: File, i: number) => (
          <li key={i}>{f.name}</li>
        ))}
      </ul>
    )}
    {progress > 0 && (
      <p className="mt-1 text-sm text-blue-600">Uploading: {progress}%</p>
    )}
  </div>
);

export default CompanyRegisterModal;
