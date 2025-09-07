import React from 'react';
import { Link } from 'react-router-dom';
import { 
  GraduationCap, 
  Award, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  Plus,
  Search,
  Download
} from 'lucide-react';
import { useWeb3 } from '../contexts/Web3Context';
import { useCertificates, useScholarships } from '../hooks/useContract';
import Logo from '../components/Logo';

const Dashboard: React.FC = () => {
  const { account, isConnected } = useWeb3();
  const { certificates, loading: certLoading, error: certError } = useCertificates(account || '');
  const { scholarships, loading: scholarshipLoading, error: scholarshipError } = useScholarships(account || '');

  const formatDate = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatEther = (wei: string) => {
    return (parseFloat(wei) / 1e18).toFixed(4);
  };

  if (!isConnected) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md mx-auto">
          <div className="mb-8">
            <Logo size="xl" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Welcome to Vignan Certificates
          </h2>
          <p className="text-gray-600 dark:text-gray-300 mb-8">
            Connect your wallet to view your certificates and manage your academic achievements on the blockchain.
          </p>
          <div className="space-y-4">
            <div className="flex items-center space-x-3 text-sm text-gray-500 dark:text-gray-400">
              <CheckCircle className="w-4 h-4" />
              <span>Secure blockchain verification</span>
            </div>
            <div className="flex items-center space-x-3 text-sm text-gray-500 dark:text-gray-400">
              <Award className="w-4 h-4" />
              <span>NFT-based certificates</span>
            </div>
            <div className="flex items-center space-x-3 text-sm text-gray-500 dark:text-gray-400">
              <Clock className="w-4 h-4" />
              <span>Instant verification</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Student Dashboard
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mt-2">
            Manage your certificates and scholarships
          </p>
        </div>
        <div className="mt-4 sm:mt-0 flex space-x-3">
          <Link to="/issue" className="btn-primary flex items-center space-x-2">
            <Plus className="w-4 h-4" />
            <span>Issue Certificate</span>
          </Link>
          <Link to="/verify" className="btn-outline flex items-center space-x-2">
            <Search className="w-4 h-4" />
            <span>Verify Certificate</span>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <div className="flex items-center">
            <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900 rounded-lg flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-primary-600 dark:text-primary-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Certificates</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {certLoading ? '...' : certificates.length}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="w-12 h-12 bg-secondary-100 dark:bg-secondary-900 rounded-lg flex items-center justify-center">
              <Award className="w-6 h-6 text-secondary-600 dark:text-secondary-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Scholarships</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {scholarshipLoading ? '...' : scholarships.length}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Valid Certificates</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {certLoading ? '...' : certificates.filter(cert => cert.isValid).length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Certificates Section */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">My Certificates</h2>
          <Link to="/issue" className="btn-outline text-sm">
            Issue New Certificate
          </Link>
        </div>

        {certLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="loading-spinner w-8 h-8" />
            <span className="ml-3 text-gray-600 dark:text-gray-300">Loading certificates...</span>
          </div>
        ) : certError ? (
          <div className="text-center py-12">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <p className="text-red-600 dark:text-red-400">{certError}</p>
          </div>
        ) : certificates.length === 0 ? (
          <div className="text-center py-12">
            <GraduationCap className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No certificates found
            </h3>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              You don't have any certificates yet. Issue your first certificate to get started.
            </p>
            <Link to="/issue" className="btn-primary">
              Issue Certificate
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {certificates.map((certificate) => (
              <div key={certificate.tokenId} className="certificate-card card p-4">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-1">
                      {certificate.courseName}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      {certificate.studentName}
                    </p>
                  </div>
                  <span className={`status-badge ${
                    certificate.isValid ? 'status-valid' : 'status-invalid'
                  }`}>
                    {certificate.isValid ? 'Valid' : 'Invalid'}
                  </span>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500 dark:text-gray-400">Grade:</span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {certificate.grade}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500 dark:text-gray-400">Department:</span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {certificate.department}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500 dark:text-gray-400">Issued:</span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {formatDate(certificate.issueDate)}
                    </span>
                  </div>
                </div>

                <div className="flex space-x-2">
                  <Link
                    to={`/verify?tokenId=${certificate.tokenId}`}
                    className="flex-1 btn-outline text-sm text-center"
                  >
                    Verify
                  </Link>
                  <button className="btn-secondary text-sm">
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Scholarships Section */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Available Scholarships</h2>
          <Link to="/scholarships" className="btn-outline text-sm">
            View All
          </Link>
        </div>

        {scholarshipLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="loading-spinner w-8 h-8" />
            <span className="ml-3 text-gray-600 dark:text-gray-300">Loading scholarships...</span>
          </div>
        ) : scholarshipError ? (
          <div className="text-center py-12">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <p className="text-red-600 dark:text-red-400">{scholarshipError}</p>
          </div>
        ) : scholarships.length === 0 ? (
          <div className="text-center py-12">
            <Award className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No scholarships available
            </h3>
            <p className="text-gray-600 dark:text-gray-300">
              You don't have any available scholarships at the moment.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {scholarships.map((scholarship) => {
              const canClaim = scholarship.isActive && 
                new Date(scholarship.releaseTime * 1000) <= new Date() &&
                parseFloat(scholarship.remainingAmount) > 0;
              
              return (
                <div key={scholarship.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      Scholarship #{scholarship.id}
                    </h3>
                    <span className={`status-badge ${
                      canClaim ? 'status-valid' : 'status-pending'
                    }`}>
                      {canClaim ? 'Available' : 'Pending'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500 dark:text-gray-400">Total Amount:</span>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {formatEther(scholarship.totalAmount)} ETH
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-500 dark:text-gray-400">Remaining:</span>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {formatEther(scholarship.remainingAmount)} ETH
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-500 dark:text-gray-400">Release Date:</span>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {formatDate(scholarship.releaseTime)}
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-500 dark:text-gray-400">Eligible Students:</span>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {scholarship.eligibleStudents.length}
                      </p>
                    </div>
                  </div>

                  {canClaim && (
                    <div className="mt-4">
                      <button className="btn-primary w-full">
                        Claim Scholarship
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
