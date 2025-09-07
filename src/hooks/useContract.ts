import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { useWeb3 } from '../contexts/Web3Context';

// Contract ABIs
const CERTIFICATE_NFT_ABI = [
  "function mintCertificate(address student, string memory courseName, string memory grade, string memory ipfsHash) external returns (uint256)",
  "function verifyCertificate(uint256 tokenId) external view returns (tuple(string studentName, string courseName, string grade, string ipfsHash, string department, uint256 issueDate, bool isRevoked, address issuer) certificateData, bool isValid)",
  "function getCertificateData(uint256 tokenId) external view returns (tuple(string studentName, string courseName, string grade, string ipfsHash, string department, uint256 issueDate, bool isRevoked, address issuer))",
  "function getStudentCertificates(address student) external view returns (uint256[])",
  "function updateCertificateDetails(uint256 tokenId, string memory studentName, string memory department) external",
  "function revokeCertificate(uint256 tokenId) external",
  "function ownerOf(uint256 tokenId) external view returns (address)",
  "function balanceOf(address owner) external view returns (uint256)",
  "function tokenURI(uint256 tokenId) external view returns (string memory)",
  "function setBaseURI(string memory baseURI) external",
  "event CertificateIssued(uint256 indexed tokenId, address indexed student, string indexed courseName, string studentName, string grade, string ipfsHash, uint256 timestamp)",
  "event CertificateRevoked(uint256 indexed tokenId, address indexed student, address indexed admin)",
  "event CertificateVerified(uint256 indexed tokenId, bool isValid)"
];

const SCHOLARSHIP_ESCROW_ABI = [
  "function depositScholarship(uint256 amount, address[] memory eligibleStudents) external payable returns (uint256)",
  "function claimScholarship(uint256 scholarshipId) external",
  "function hasRequiredCertificates(address student) external view returns (bool)",
  "function getStudentScholarships(address student) external view returns (uint256[])",
  "function scholarships(uint256 scholarshipId) external view returns (tuple(uint256 totalAmount, uint256 claimedAmount, uint256 remainingAmount, address[] eligibleStudents, uint256 createdAt, uint256 releaseTime, bool isActive, address createdBy))",
  "function totalClaimed(address student) external view returns (uint256)",
  "function getContractBalance() external view returns (uint256)",
  "event ScholarshipDeposited(uint256 indexed scholarshipId, uint256 amount, address[] eligibleStudents, uint256 timestamp)",
  "event ScholarshipClaimed(uint256 indexed scholarshipId, address indexed student, uint256 amount, uint256 timestamp)"
];

// Contract addresses
const CONTRACT_ADDRESSES = {
  CertificateNFT: import.meta.env.VITE_CERTIFICATE_NFT_ADDRESS || '',
  ScholarshipEscrow: import.meta.env.VITE_SCHOLARSHIP_ESCROW_ADDRESS || ''
};

export interface CertificateData {
  studentName: string;
  courseName: string;
  grade: string;
  ipfsHash: string;
  department: string;
  issueDate: number;
  isRevoked: boolean;
  issuer: string;
}

export interface ScholarshipData {
  totalAmount: string;
  claimedAmount: string;
  remainingAmount: string;
  eligibleStudents: string[];
  createdAt: number;
  releaseTime: number;
  isActive: boolean;
  createdBy: string;
}

export const useContract = () => {
  const { provider, isConnected } = useWeb3();
  const [contracts, setContracts] = useState<{
    certificateNFT: ethers.Contract | null;
    scholarshipEscrow: ethers.Contract | null;
  }>({
    certificateNFT: null,
    scholarshipEscrow: null
  });

  useEffect(() => {
    if (provider && isConnected) {
      const certificateNFT = new ethers.Contract(
        CONTRACT_ADDRESSES.CertificateNFT,
        CERTIFICATE_NFT_ABI,
        provider
      );

      const scholarshipEscrow = new ethers.Contract(
        CONTRACT_ADDRESSES.ScholarshipEscrow,
        SCHOLARSHIP_ESCROW_ABI,
        provider
      );

      setContracts({
        certificateNFT,
        scholarshipEscrow
      });
    }
  }, [provider, isConnected]);

  const getSignedContracts = () => {
    if (!provider) return null;

    return {
      certificateNFT: contracts.certificateNFT?.connect(provider.getSigner()),
      scholarshipEscrow: contracts.scholarshipEscrow?.connect(provider.getSigner())
    };
  };

  return {
    contracts,
    getSignedContracts,
    isConnected
  };
};

export const useCertificates = (studentAddress: string) => {
  const { contracts } = useContract();
  const [certificates, setCertificates] = useState<Array<CertificateData & { tokenId: string; isValid: boolean }>>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCertificates = async () => {
      if (!contracts.certificateNFT || !studentAddress) return;

      try {
        setLoading(true);
        setError(null);

        const tokenIds = await contracts.certificateNFT.getStudentCertificates(studentAddress);
        const certificateData = await Promise.all(
          tokenIds.map(async (tokenId: bigint) => {
            const [data, isValid] = await contracts.certificateNFT.verifyCertificate(tokenId);
            return {
              tokenId: tokenId.toString(),
              ...data,
              isValid
            };
          })
        );

        setCertificates(certificateData);
      } catch (err: any) {
        console.error('Error fetching certificates:', err);
        setError('Failed to fetch certificates');
      } finally {
        setLoading(false);
      }
    };

    fetchCertificates();
  }, [contracts.certificateNFT, studentAddress]);

  return { certificates, loading, error };
};

export const useScholarships = (studentAddress: string) => {
  const { contracts } = useContract();
  const [scholarships, setScholarships] = useState<Array<ScholarshipData & { id: string }>>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchScholarships = async () => {
      if (!contracts.scholarshipEscrow || !studentAddress) return;

      try {
        setLoading(true);
        setError(null);

        const scholarshipIds = await contracts.scholarshipEscrow.getStudentScholarships(studentAddress);
        const scholarshipData = await Promise.all(
          scholarshipIds.map(async (scholarshipId: bigint) => {
            const data = await contracts.scholarshipEscrow.scholarships(scholarshipId);
            return {
              id: scholarshipId.toString(),
              ...data
            };
          })
        );

        setScholarships(scholarshipData);
      } catch (err: any) {
        console.error('Error fetching scholarships:', err);
        setError('Failed to fetch scholarships');
      } finally {
        setLoading(false);
      }
    };

    fetchScholarships();
  }, [contracts.scholarshipEscrow, studentAddress]);

  return { scholarships, loading, error };
};

export const useCertificateVerification = () => {
  const { contracts } = useContract();
  const [verificationResult, setVerificationResult] = useState<{
    certificateData: CertificateData | null;
    isValid: boolean;
    loading: boolean;
    error: string | null;
  }>({
    certificateData: null,
    isValid: false,
    loading: false,
    error: null
  });

  const verifyCertificate = async (tokenId: string) => {
    if (!contracts.certificateNFT) return;

    try {
      setVerificationResult(prev => ({ ...prev, loading: true, error: null }));
      
      const [certificateData, isValid] = await contracts.certificateNFT.verifyCertificate(tokenId);
      
      setVerificationResult({
        certificateData,
        isValid,
        loading: false,
        error: null
      });
    } catch (err: any) {
      console.error('Error verifying certificate:', err);
      setVerificationResult(prev => ({
        ...prev,
        loading: false,
        error: 'Failed to verify certificate'
      }));
    }
  };

  return { verificationResult, verifyCertificate };
};