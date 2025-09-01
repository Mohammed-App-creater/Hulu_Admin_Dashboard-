import { CreateCompanyForm } from '@/types';
import React, { useState } from 'react';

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
  const [formData, setFormData] = useState<CreateCompanyForm>({
    fullName: '',
    phone: '',
    email: '',
    password: '',
    location: '',
    companyLogo: '',
    businessLocation: '',
    verificationDocuments: [],
  });

  if (!visible) return null;

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    if (e.target.name === 'companyLogo') {
      setFormData({ ...formData, companyLogo: e.target.files[0].name });
    } else if (e.target.name === 'verificationDocuments') {
      setFormData({
        ...formData,
        verificationDocuments: Array.from(e.target.files).map(
          (file) => file.name
        ),
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('form data from company', formData);
    onSubmit(formData);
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
            <div>
              <label className="block text-sm font-medium mb-1">
                Full Name
              </label>
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                className="w-full rounded-md border border-gray-300 bg-gray-50 p-2.5 focus:border-black focus:ring-1 focus:ring-black"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Phone</label>
              <input
                type="text"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className="w-full rounded-md border border-gray-300 bg-gray-50 p-2.5 focus:border-black focus:ring-1 focus:ring-black"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full rounded-md border border-gray-300 bg-gray-50 p-2.5 focus:border-black focus:ring-1 focus:ring-black"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Password</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="w-full rounded-md border border-gray-300 bg-gray-50 p-2.5 focus:border-black focus:ring-1 focus:ring-black"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Location</label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                className="w-full rounded-md border border-gray-300 bg-gray-50 p-2.5 focus:border-black focus:ring-1 focus:ring-black"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Business Location
              </label>
              <input
                type="text"
                name="businessLocation"
                value={formData.businessLocation}
                onChange={handleChange}
                className="w-full rounded-md border border-gray-300 bg-gray-50 p-2.5 focus:border-black focus:ring-1 focus:ring-black"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Company Logo
              </label>
              <div className="flex items-center justify-center w-full">
                <label
                  htmlFor="companyLogo"
                  className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-600 rounded-xl cursor-pointer hover:bg-gray-900 transition"
                >
                  <svg
                    className="w-8 h-8 mb-2 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6h.1a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                    />
                  </svg>
                  <p className="text-sm text-gray-400">
                    <span className="font-semibold text-white">
                      Click to upload
                    </span>{' '}
                    or drag & drop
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

              {formData.companyLogo && (
                <div className="mt-2 text-sm text-gray-700">
                  Selected logo: {formData.companyLogo}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Verification Documents
              </label>
              <div className="flex items-center justify-center w-full">
                <label
                  htmlFor="verificationDocuments"
                  className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-600 rounded-xl cursor-pointer hover:bg-gray-900 transition"
                >
                  <svg
                    className="w-8 h-8 mb-2 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6h.1a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                    />
                  </svg>
                  <p className="text-sm text-gray-400">
                    <span className="font-semibold text-white">
                      Click to upload
                    </span>{' '}
                    or drag & drop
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

              {formData.verificationDocuments.length > 0 && (
                <ul className="mt-2 text-sm text-gray-700 list-disc pl-5">
                  {formData.verificationDocuments.map((file, idx) => (
                    <li key={idx}>{file}</li>
                  ))}
                </ul>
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
              disabled={isCreating}
            >
              {isCreating ? 'Creating...' : 'Create Company'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CompanyRegisterModal;
