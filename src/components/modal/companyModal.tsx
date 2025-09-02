import React, { useState } from 'react';
import { CreateCompanyForm } from '@/types';
import { toast } from 'sonner';
import { getToken } from '@/lib/Token';

const API_BASE = import.meta.env.VITE_API_URL;

interface CompanyRegisterModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (data: CreateCompanyForm) => void;
  isCreating: boolean;
}

const CompanyRegisterModal: React.FC<CompanyRegisterModalProps> = ({
  visible,
  onClose,
  onSubmit,
  isCreating,
}) => {
  const [formData, setFormData] = useState<
    Omit<
      CreateCompanyForm,
      | 'companyLogo'
      | 'verificationDocuments'
      | 'companyLogoFile'
      | 'verificationFiles'
    >
  >({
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

  if (!visible) return null;

  const token = getToken();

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
      let uploadedLogoUrl = '';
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

          if (errorData?.errors && Array.isArray(errorData.errors)) {
            const messages = errorData.errors
              .map((err: any) => err.message)
              .join('\n');
            toast.error(messages);
          } else {
            toast.error(errorData.message || 'Upload failed');
          }
          return;
        }

        const result = await res.json();
        uploadedLogoUrl = result.url;
      }

      // Upload verification documents in parallel
      const uploadedDocsUrls: string[] = [];
      for (let i = 0; i < verificationFiles.length; i++) {
        const file = verificationFiles[i];
        const docFormData = new FormData();
        docFormData.append('file', file);

        const res = await fetch(`${API_BASE}/api/storage/file`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: docFormData,
        });

        if (!res.ok) {
          const errorData = await res.json();

          if (errorData?.errors && Array.isArray(errorData.errors)) {
            const messages = errorData.errors
              .map((err: any) => err.message)
              .join('\n');
            toast.error(messages);
          } else {
            toast.error(errorData.message || 'Upload failed');
          }
          return;
        }

        const result = await res.json();
        uploadedDocsUrls.push(result.url);

        // Update progress
        setUploadProgress(
          Math.round(((i + 1) / verificationFiles.length) * 100)
        );
      }

      // Submit final form
      onSubmit({
        ...formData,
        companyLogo: uploadedLogoUrl,
        verificationDocuments: uploadedDocsUrls,
      });
    } catch (error) {
      console.error(error);
      alert(error instanceof Error ? error.message : 'Upload failed');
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
          <h2 className="text-xl font-semibold">Company Registration</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            ✕
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 sm:grid-cols-2 sm:gap-5">
            {/* Standard Inputs */}
            {[
              {
                label: 'Full Name',
                name: 'fullName',
                type: 'text',
                required: true,
              },
              { label: 'Phone', name: 'phone', type: 'text', required: true },
              { label: 'Email', name: 'email', type: 'email', required: true },
              {
                label: 'Password',
                name: 'password',
                type: 'password',
                required: true,
              },
              { label: 'Location', name: 'location', type: 'text' },
              {
                label: 'Business Location',
                name: 'businessLocation',
                type: 'text',
              },
            ].map((field) => (
              <div key={field.name}>
                <label className="block text-sm font-medium mb-1">
                  {field.label}
                </label>
                <input
                  type={field.type}
                  name={field.name}
                  value={formData[field.name as keyof typeof formData]}
                  onChange={handleChange}
                  className="w-full rounded-md border border-gray-300 bg-gray-50 p-2.5 focus:border-black focus:ring-1 focus:ring-black"
                  required={field.required}
                />
              </div>
            ))}

            {/* Company Logo */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Company Logo
              </label>
              <div className="flex items-center justify-center w-full">
                <label
                  htmlFor="companyLogo"
                  className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-600 rounded-xl cursor-pointer hover:bg-gray-200 transition"
                >
                  <p className="text-sm text-gray-700 font-semibold">
                    Click to upload or drag & drop
                  </p>
                  <p className="text-xs text-gray-500">
                    PNG, JPG, SVG (max. 2MB)
                  </p>
                </label>
                <input
                  id="companyLogo"
                  type="file"
                  name="companyLogo"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>
              {companyLogoFile && (
                <div className="mt-2 text-sm text-gray-700">
                  Selected logo: {companyLogoFile.name}
                </div>
              )}
            </div>

            {/* Verification Documents */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Verification Documents
              </label>
              <div className="flex items-center justify-center w-full">
                <label
                  htmlFor="verificationDocuments"
                  className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-600 rounded-xl cursor-pointer hover:bg-gray-200 transition"
                >
                  <p className="text-sm text-gray-700 font-semibold">
                    Click to upload or drag & drop
                  </p>
                  <p className="text-xs text-gray-500">PDF, DOCX (max. 5MB)</p>
                </label>
                <input
                  id="verificationDocuments"
                  type="file"
                  name="verificationDocuments"
                  multiple
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>
              {verificationFiles.length > 0 && (
                <ul className="mt-2 text-sm text-gray-700 list-disc pl-5">
                  {verificationFiles.map((file, idx) => (
                    <li key={idx}>{file.name}</li>
                  ))}
                </ul>
              )}
              {uploadProgress > 0 && (
                <p className="mt-1 text-sm text-blue-600">
                  Uploading: {uploadProgress}%
                </p>
              )}
            </div>
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-3 pt-4 mx-10 mt-10">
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
              {loading || isCreating ? 'Creating...' : 'Create Company'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CompanyRegisterModal;
