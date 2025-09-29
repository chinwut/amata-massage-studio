import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import amataMassageLogo from "../assets/amata-logo_bg_black.png";
import paidlogo from "../assets/paid.png";
import {
  collection,
  getDocs,
  addDoc,
  doc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";
import { db } from "../firebase-config";
import moment from "moment-timezone";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { Image, Spinner } from "@chakra-ui/react";
import {
  extendTheme,
  ChakraProvider,
  Box,
  VStack,
  Heading,
  FormControl,
  FormLabel,
  Input,
  Select,
  Button,
  Checkbox,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
} from "@chakra-ui/react";
import { useState, useRef, useEffect } from 'react';

const theme = extendTheme({
  colors: {
    brand: {
      50: '#FEF0E2',
      100: '#FDE2C5',
      500: '#FDC27F',  // primary soft orange
      600: '#E1724F',  // secondary terracotta
      700: '#D15A3B',  // darker terracotta
    },
    accent: {
      500: '#E1724F',
      600: '#D15A3B',
    },
    gold: {
      500: '#C6A65A',
      600: '#B39451',
    },
  },
  fonts: {
    body: "system-ui, sans-serif",
    heading: "Georgia, serif",
  },
  fontSizes: {
    xs: "0.65rem",
    sm: "0.75rem",
    md: "0.85rem",
    lg: "0.95rem",
    xl: "1.05rem",
    "2xl": "1.25rem",
    "3xl": "1.5rem",
    "4xl": "1.75rem",
  },
});

const Form = () => {
  const initialFormData = {
    clientName: "",
    emailInput: "",
    dateInput: moment().tz("America/New_York").toDate(),
    minutesInput: "",
    priceInput: "",
    clientAddress: "",
    includeAddress: false,
    invoiceNumber: "",
    transactionNumber: "",
    transactionDate: moment().tz("America/New_York").toDate(),
    transactionType: "",
    transactionAmount: "",
    hstRate: "13",
  };
  const [formData, setFormData] = useState(initialFormData);
  const [showModal, setShowModal] = useState(false);
  const [errors, setErrors] = useState({});
  const [modalContent, setModalContent] = useState("");
  const [tempDiv, setTempDiv] = useState(null);
  const contentRef = useRef(null);
  const [practitioners, setPractitioners] = useState([]);
  const [selectedPractitioner, setSelectedPractitioner] = useState("");

  const [selectedPractitionerName, setSelectedPractitionerName] = useState("");
  const [selectedPractitionerId, setSelectedPractitionerId] = useState("");
  const [showPractitionerModal, setShowPractitionerModal] = useState(false);
  const [newPractitioner, setNewPractitioner] = useState({
    practitioner_id: "",
    name: "",
  });
  const [typeOfMessages, setTypeOfMessages] = useState([]);
  const [selectedTypeOfMessage, setSelectedTypeOfMessage] = useState("");

  const [selectedTypeOfMessageName, setSelectedTypeOfMessageName] =
    useState("");
  const [showTypeOfMessageModal, setShowTypeOfMessageModal] = useState(false);
  const [newTypeOfMessage, setNewTypeOfMessage] = useState("");
  const [editingPractitioner, setEditingPractitioner] = useState(null);
  const [editingTypeOfMessage, setEditingTypeOfMessage] = useState(null);

  const [includeTransactions, setIncludeTransactions] = useState(false);

  const receiptDetailsRef = useRef(null);
  const [isSending, setIsSending] = useState(false);
  const fetchPractitioners = async () => {
    try {
      const practitionersCollection = collection(db, "Practitioner");
      console.log('Fetching practitioners...');
      const practitionersSnapshot = await getDocs(practitionersCollection);
      console.log('Practitioners snapshot:', practitionersSnapshot);
      const practitionersList = practitionersSnapshot.docs.map((doc) => ({
        id: doc.id,
        practitioner_id: doc.data().practitioner_id,
        name: doc.data().name,
      }));
      setPractitioners(practitionersList);
    } catch (error) {
      console.error('Error fetching practitioners:', error);
      // Handle the error appropriately
    }
  };

  const fetchTypeOfMessages = async () => {
    const typeOfMessagesCollection = collection(db, "TypeOfMessage");
    const typeOfMessagesSnapshot = await getDocs(typeOfMessagesCollection);
    const typeOfMessagesList = typeOfMessagesSnapshot.docs.map((doc) => ({
      id: doc.id,
      value: doc.data().value,
    }));
    setTypeOfMessages(typeOfMessagesList);
  };

  useEffect(() => {
    fetchPractitioners();
    fetchTypeOfMessages();
  }, []);

  const handlePractitionerChange = (e) => {
    setSelectedPractitioner(e.target.value);
    const practitioner = practitioners.find((p) => p.id === e.target.value);
    if (practitioner) {
      setSelectedPractitionerName(practitioner.name);
      setSelectedPractitionerId(practitioner.practitioner_id);
    }
  };

  const handleAddPractitioner = async () => {
    try {
      const practitionersCollection = collection(db, "Practitioner");
      await addDoc(practitionersCollection, {
        practitioner_id: newPractitioner.practitioner_id,
        name: newPractitioner.name,
      });
      setNewPractitioner({ practitioner_id: "", name: "" });
      // setShowPractitionerModal(false);
      fetchPractitioners();
    } catch (error) {
      console.error("Error adding practitioner: ", error);
    }
  };

  const handleUpdatePractitioner = async (docId, newData) => {
    try {
      console.log("Updating practitioner:", docId, newData);
      const practitionerRef = doc(db, "Practitioner", docId);
      await updateDoc(practitionerRef, {
        name: newData.name,
        practitioner_id: newData.practitioner_id,
      });
      console.log("Practitioner updated successfully");
      fetchPractitioners();
      setEditingPractitioner(null);
      // setShowPractitionerModal(false);
    } catch (error) {
      console.error("Error updating practitioner: ", error);
    }
  };

  const handleDeletePractitioner = async (docId) => {
    try {
      console.log("Deleting practitioner:", docId);
      await deleteDoc(doc(db, "Practitioner", docId));
      console.log("Practitioner deleted successfully");
      fetchPractitioners();
    } catch (error) {
      console.error("Error deleting practitioner: ", error);
    }
  };

  const handleTypeOfMessageChange = (e) => {
    setSelectedTypeOfMessage(e.target.value);
    const typeOfMessage = typeOfMessages.find((t) => t.id === e.target.value);
    if (typeOfMessage) {
      setSelectedTypeOfMessageName(typeOfMessage.value);
    }
  };

  const handleAddTypeOfMessage = async () => {
    try {
      const typeOfMessagesCollection = collection(db, "TypeOfMessage");
      await addDoc(typeOfMessagesCollection, { value: newTypeOfMessage });
      setNewTypeOfMessage("");
      setShowTypeOfMessageModal(false);
      fetchTypeOfMessages();
    } catch (error) {
      console.error("Error adding type of massage: ", error);
    }
  };

  const handleUpdateTypeOfMessage = async (id, newValue) => {
    try {
      console.log("Updating type of massage:", id, newValue);
      const typeOfMessageRef = doc(db, "TypeOfMessage", id);
      await updateDoc(typeOfMessageRef, { value: newValue });
      console.log("Type of massage updated successfully");
      fetchTypeOfMessages();
      setEditingTypeOfMessage(null);
      setShowTypeOfMessageModal(false);
    } catch (error) {
      console.error("Error updating type of massage: ", error);
    }
  };

  const handleDeleteTypeOfMessage = async (id) => {
    try {
      console.log("Deleting type of massage:", id);
      await deleteDoc(doc(db, "TypeOfMessage", id));
      console.log("Type of massage deleted successfully");
      fetchTypeOfMessages();
    } catch (error) {
      console.error("Error deleting type of massage: ", error);
    }
  };

  const validateNumericInput = (value, allowDecimal = true) => {
    const regex = allowDecimal ? /^[0-9]*\.?[0-9]*$/ : /^[0-9]*$/;
    return regex.test(value);
  };

  const handleNumericChange = (e, allowDecimal = true) => {
    const { name, value } = e.target;
    if (validateNumericInput(value, allowDecimal)) {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.clientName) newErrors.clientName = "Client Name is required";
    if (!formData.emailInput) newErrors.emailInput = "Email is required";
    if (!formData.minutesInput) newErrors.minutesInput = "Minutes are required";
    if (!selectedPractitioner) newErrors.practitioner = "Practitioner is required";
    if (!selectedTypeOfMessage) newErrors.typeOfMessage = "Type of Massage is required";
    if (!formData.hstRate) newErrors.hstRate = "HST Rate is required";
    if (formData.includeAddress && !formData.clientAddress) newErrors.clientAddress = "Client Address is required when enabled";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const generateHtmlContent = (useForPopup, hstCurrent, totalCurrent) => `
  <div style="font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 40px; background-color: white;">
    <!-- Top border -->
    <div style="display: flex; height: 4px; margin-bottom: 20px;">
      <div style="flex: 7; background-color: #000000;"></div>
      <div style="flex: 3; background-color: #E1724F;"></div>
    </div>

    <!-- Header Section with Invoice Details and Business Info -->
    <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 40px;">
      <div>
        <h1 style="font-size: 36px; color: #E1724F; margin: 0 0 20px 0; font-weight: bold;">INVOICE</h1>
        <div style="margin-bottom: 5px;">
          ${formData.invoiceNumber ? `<p style="margin: 5px 0; font-size: 14px;"><b>Invoice:</b> ${formData.invoiceNumber}</p>` : ''}
          <p style="margin: 5px 0; font-size: 14px;"><b>Date:</b> ${moment(formData.dateInput).tz("America/New_York").format("MMMM D, YYYY")}</p>
          <p style="margin: 5px 0; font-size: 14px;"><strong>Client:</strong> <span style="font-weight: bold; font-size: 18px;">${formData.clientName}</span></p>
          ${formData.includeAddress ? `<p style="margin: 5px 0; font-size: 14px;">Address: ${formData.clientAddress}</p>` : ''}
          <p style="margin: 5px 0; font-size: 14px;"><strong>Email:</strong> ${formData.emailInput}</p>
        </div>
      </div>

      <div style="text-align: right;">
        <div style="display: flex; justify-content: flex-end;">
          <img src="${amataMassageLogo}" alt="Amata Massage Logo" style="height: 57px; margin-bottom: 10px;">
        </div>
        <p style="color: #E1724F; margin: 5px 0; font-weight: bold;">Amata Massage Studio</p>
        <p style="margin: 2px 0; font-size: 14px;">2445 Yonge St, 2nd Floor</p>
        <p style="margin: 2px 0; font-size: 14px;">Toronto, ON M4P 2E7</p>
        <p style="margin: 2px 0; font-size: 14px;">Email: info@amatamassage.ca</p>
        <p style="margin: 2px 0; font-size: 14px;">Tel: 647-897-4289</p>
      </div>
    </div>


    <!-- H.S.T Number -->
    <div style="text-align: right; margin-bottom: 10px;">
      <p style="margin: 5px 0; font-size: 14px;"><b>H.S.T. #${import.meta.env.VITE_HST_ID}</b></p>
    </div>

    <!-- Service Table -->
    <table style="width: 100%; border-collapse: collapse; margin-bottom: 30px; border-top: 1px solid black; border-bottom: 1px solid black; font-size: 12px;">
      <thead>
        <tr>
          <th style="padding: 10px; text-align: left; border-bottom: 1px solid black;">Date Of Service</th>
          <th style="padding: 10px; text-align: left; border-bottom: 1px solid black;">Type Of Treatment</th>
          <th style="padding: 10px; text-align: left; border-bottom: 1px solid black;">Minutes</th>
          <th style="padding: 10px; text-align: right; border-bottom: 1px solid black;">Price</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td style="padding: 10px;">${moment(formData.dateInput).tz("America/New_York").format("YYYY-MM-DD")}</td>
          <td style="padding: 10px;">${selectedTypeOfMessageName}</td>
          <td style="padding: 10px;">${formData.minutesInput}</td>
          <td style="padding: 10px; text-align: right;">$${formData.priceInput}</td>
        </tr>
      </tbody>
    </table>

    <!-- Footer Section with PAID stamp -->
    <div style="font-size: 12px; display: flex; justify-content: space-between; align-items: flex-start;">
      <div style="align-self: flex-start; min-width: 220px;">
        <p style="margin: 5px 0;">Practitioner: <strong>${selectedPractitionerName}</strong></p>
        <p style="margin: 5px 0;  text-overflow: ellipsis;">Licence No: <strong>${selectedPractitionerId}</strong></p>
      </div>
      <div style="text-align: center;">
        <img src="${paidlogo}" alt="Paid" style="width: 80px; height: auto;">
      </div>
      <div style="text-align: right; min-width: 220px;">
        <p style="margin: 5px 0;">Subtotal: $${formData.priceInput}</p>
        <p style="margin: 5px 0;">HST (${formData.hstRate}%): $${hstCurrent}</p>
        <h1 style="font-size: 28px; color: #E1724F; margin: 0; font-weight: bold; white-space: nowrap;">TOTAL: $${totalCurrent}</h1>
      </div>
    </div>

    ${includeTransactions ? `
      <div style="margin-top: 30px;">
        <h3 style="color: #E1724F; margin-bottom: 15px;">Transaction Details</h3>
        <table style="width: 100%; border-collapse: collapse; border-top: 1px solid black; border-bottom: 1px solid black; font-size: 12px;">
          <thead>
            <tr>
              <th style="padding: 12px; text-align: left; border-bottom: 1px solid black;">Transaction Number</th>
              <th style="padding: 12px; text-align: left; border-bottom: 1px solid black;">Date</th>
              <th style="padding: 12px; text-align: left; border-bottom: 1px solid black;">Type</th>
              <th style="padding: 12px; text-align: right; border-bottom: 1px solid black;">Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="padding: 12px;">${formData.transactionNumber}</td>
              <td style="padding: 12px;">${moment(formData.transactionDate).tz("America/New_York").format("YYYY-MM-DD")}</td>
              <td style="padding: 12px;">${formData.transactionType}</td>
              <td style="padding: 12px; text-align: right;">$${formData.transactionAmount}</td>
            </tr>
          </tbody>
        </table>
      </div>
    ` : ''}

    <h1 style="font-size: 36px; color: #E1724F; margin: 20px 0; font-weight: bold; text-align: center;">THANK YOU</h1>

    <div style="display: flex; height: 4px; margin-bottom: 20px;">
      <div style="flex: 3; background-color: #E1724F;"></div>
      <div style="flex: 7; background-color: #000000;"></div>
    </div>

  </div>
`;

  const generatePdfContent = (useForPopup, hstCurrent, totalCurrent) => `
  <div style="font-family: Arial, sans-serif; width: 210mm; padding: 20mm; box-sizing: border-box; background-color: white;">
    <!-- Top border -->
    <div style="display: flex; height: 4px; margin-bottom: 20px;">
      <div style="flex: 7; background-color: #000000;"></div>
      <div style="flex: 3; background-color: #E1724F;"></div>
    </div>

    <!-- Header Section -->
    <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 40px;">
      <div>
        <h1 style="font-size: 36px; color: #E1724F; margin: 0 0 20px 0; font-weight: bold;">INVOICE</h1>
        <div style="margin-bottom: 5px;">
          ${formData.invoiceNumber ? `<p style="margin: 5px 0; font-size: 14px;"><b>Invoice:</b> ${formData.invoiceNumber}</p>` : ''}
          <p style="margin: 5px 0; font-size: 14px;"><b>Date:</b> ${moment(formData.dateInput).tz("America/New_York").format("MMMM D, YYYY")}</p>
          <p style="margin: 5px 0; font-size: 14px;"><strong>Client:</strong> <span style="font-weight: bold; font-size: 18px;">${formData.clientName}</span></p>
          ${formData.includeAddress ? `<p style="margin: 5px 0; font-size: 14px;">Address: ${formData.clientAddress}</p>` : ''}
          <p style="margin: 5px 0; font-size: 14px;"><strong>Email:</strong> ${formData.emailInput}</p>
        </div>
      </div>

      <div style="text-align: right;">
        <div style="display: flex; justify-content: flex-end;">
          <img src="${amataMassageLogo}" alt="Amata Massage Logo" style="height: 57px; margin-bottom: 10px;">
        </div>
        <p style="color: #E1724F; margin: 5px 0; font-weight: bold;">Amata Massage Studio</p>
        <p style="margin: 2px 0; font-size: 14px;">2445 Yonge St, 2nd Floor</p>
        <p style="margin: 2px 0; font-size: 14px;">Toronto, ON M4P 2E7</p>
        <p style="margin: 2px 0; font-size: 14px;">Email: info@amatamassage.ca</p>
        <p style="margin: 2px 0; font-size: 14px;">Tel: 647-897-4289</p>
      </div>
    </div>

    <!-- H.S.T Number -->
    <div style="text-align: right; margin-bottom: 10px;">
      <p style="margin: 5px 0; font-size: 14px;"><b>H.S.T. #${import.meta.env.VITE_HST_ID}</b></p>
    </div>

    <!-- Service Table -->
    <table style="width: 100%; border-collapse: collapse; margin-bottom: 30px; border-top: 1px solid black; border-bottom: 1px solid black; font-size: 12px;">
      <thead>
        <tr>
          <th style="padding: 10px; text-align: left; border-bottom: 1px solid black;">Date Of Service</th>
          <th style="padding: 10px; text-align: left; border-bottom: 1px solid black;">Type Of Treatment</th>
          <th style="padding: 10px; text-align: left; border-bottom: 1px solid black;">Minutes</th>
          <th style="padding: 10px; text-align: right; border-bottom: 1px solid black;">Price</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td style="padding: 10px;">${moment(formData.dateInput).tz("America/New_York").format("YYYY-MM-DD")}</td>
          <td style="padding: 10px;">${selectedTypeOfMessageName}</td>
          <td style="padding: 10px;">${formData.minutesInput}</td>
          <td style="padding: 10px; text-align: right;">$${formData.priceInput}</td>
        </tr>
      </tbody>
    </table>

    <!-- Footer Section with PAID stamp -->
    <div style="font-size: 12px;display: flex; justify-content: space-between; align-items: flex-start;">
      <div style="align-self: flex-start; min-width: 220px;">
        <p style="margin: 5px 0;">Practitioner: <strong>${selectedPractitionerName}</strong></p>
        <p style="margin: 5px 0; text-overflow: ellipsis;">Licence No: <strong>${selectedPractitionerId}</strong></p>
      </div>
      <div style="text-align: center;">
        <img src="${paidlogo}" alt="Paid" style="width: 80px; height: auto;">
      </div>
      <div style="text-align: right; min-width: 220px;">
        <p style="margin: 5px 0;">Subtotal: $${formData.priceInput}</p>
        <p style="margin: 5px 0;">HST (${formData.hstRate}%): $${hstCurrent}</p>
        <h1 style="font-size: 28px; color: #E1724F; margin: 0; font-weight: bold; white-space: nowrap;">TOTAL: $${totalCurrent}</h1>
      </div>
    </div>

    ${includeTransactions ? `
      <div style="margin-top: 30px;">
        <h3 style="color: #E1724F; margin-bottom: 15px;">Transaction Details</h3>
        <table style="width: 100%; border-collapse: collapse; border-top: 1px solid black; border-bottom: 1px solid black; font-size: 12px;">
          <thead>
            <tr>
              <th style="padding: 12px; text-align: left; border-bottom: 1px solid black;">Transaction Number</th>
              <th style="padding: 12px; text-align: left; border-bottom: 1px solid black;">Date</th>
              <th style="padding: 12px; text-align: left; border-bottom: 1px solid black;">Type</th>
              <th style="padding: 12px; text-align: right; border-bottom: 1px solid black;">Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="padding: 12px;">${formData.transactionNumber}</td>
              <td style="padding: 12px;">${moment(formData.transactionDate).tz("America/New_York").format("YYYY-MM-DD")}</td>
              <td style="padding: 12px;">${formData.transactionType}</td>
              <td style="padding: 12px; text-align: right;">$${formData.transactionAmount}</td>
            </tr>
          </tbody>
        </table>
      </div>
    ` : ''}

    <h1 style="font-size: 36px; color: #E1724F; margin: 20px 0; font-weight: bold; text-align: center;">THANK YOU</h1>
    <div style="display: flex; height: 4px; margin-bottom: 20px;">
      <div style="flex: 3; background-color: #E1724F;"></div>
      <div style="flex: 7; background-color: #000000;"></div>
    </div>
    
  </div>
`;
  const pdfForDownload = async (tempDiv) => {
    const tempContainer = document.createElement("div");
    tempContainer.innerHTML = tempDiv;
    document.body.appendChild(tempContainer);

    try {
      const canvas = await html2canvas(tempContainer, {
        logging: true,
        useCORS: true,
        scale: 3,
        width: 1000,
        height: 1200,
        windowWidth: 900,
        windowHeight: 700,
        onclone: (clonedDoc) => {
          const clonedContainer = clonedDoc.querySelector("div");
          if (clonedContainer) {
            clonedContainer.style.width = "1000px";
            clonedContainer.style.height = "700px";
          }
        },
      });

      const imgData = canvas.toDataURL("image/jpeg", 1.0);

      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
        compress: true,
      });

      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

      pdf.addImage(
        imgData,
        "JPEG",
        0,
        0,
        pdfWidth,
        pdfHeight,
        undefined,
        "FAST"
      );

      return { pdf, imgData };
    } finally {
      document.body.removeChild(tempContainer);
    }
  };

  // New function to download PDF
  const downloadPdf = (pdf, fileName) => {
    pdf.save(fileName + ".pdf");
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const hstRate = parseFloat(formData.hstRate) / 100; // Convert percentage to decimal
    const hstCurrent = (formData.priceInput * hstRate).toFixed(2);
    const totalCurrent = (
      parseFloat(formData.priceInput) + parseFloat(hstCurrent)
    ).toFixed(2);

    const pdfContent = generatePdfContent(true, hstCurrent, totalCurrent);
    const htmlContentNoPopup = generateHtmlContent(
      false,
      hstCurrent,
      totalCurrent
    );
    const tempDiv = `
      <div style="position: absolute; top: 120%; left: 10%; right: 10%; ">
        ${pdfContent}
      </div>
    `;
    setTempDiv(tempDiv);
    setModalContent(htmlContentNoPopup);
    setShowModal(true);
  };

  const handleCancel = async () => {
    setShowModal(false);
    if (receiptDetailsRef.current) {
      receiptDetailsRef.current.scrollIntoView({ behavior: "smooth" });
    }
  };
  const handleDateChange = (date, fieldName) => {
    setFormData({
      ...formData,
      [fieldName]: moment(date).tz("America/New_York").toDate(),
    });
  };
  const handleSendEmail = async () => {
    setIsSending(true);
    const sendEmailFlag = true;
    const downloadPdfFlag = true;
    const downloadJpgFlag = false;

    // Create a temporary container for the content
    const tempContainer = document.createElement("div");
    tempContainer.innerHTML = tempDiv;
    document.body.appendChild(tempContainer);

    try {
      const { pdf, imgData } = await pdfForDownload(tempDiv);

      const formattedDate = moment().tz("America/New_York").format("YYYYMMDD");
      // Use full client name (without spaces) for filename
      const clientNameFormatted = formData.clientName.replace(/\s+/g, "");
      const fileName = `${clientNameFormatted}-${formattedDate}_receipt`;

      // Convert PDF to base64 string
      const pdfBase64 = pdf.output("datauristring");

      const sendEmail = async (flag = true) => {
        if (!flag) return;
        console.log("Sending email", formData.emailInput);
        try {
          const response = await fetch(
            `${import.meta.env.VITE_EMAIL_SERVICE_URL}/sendEmail`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                email: formData.emailInput,
                subject: "Your Receipt for Insurance Submission",
                message: `
Hi ${formData.clientName},

Thanks for visiting Amata Massage Studio! Please find your receipt attached for your insurance claim.

💡 Quick Tip: If you don't see your therapist listed under our address (2445 Yonge St, 2nd Floor), just select "Provider Not Listed" to proceed with your claim.

We appreciate you choosing us for your care and look forward to seeing you again soon! If you have any questions, feel free to reach out.
Warm regards,

Amata Massage Studio
📍 2445 Yonge St, 2nd Floor, Toronto, ON M4P 2E7
📞 647-897-4289
              `,
                attachment: {
                  filename: `${fileName}.pdf`,
                  content: pdfBase64.split(",")[1],
                },
                   bccEmail: "info.amata.massage@gmail.com,amatams789@gmail.com "
              }),
            }
          );

          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }

          const result = await response.json();
          console.log("Email sent successfully:", result);
        } catch (error) {
          console.error("Failed to send email:", error);
          throw error; // Re-throw the error to be caught in the outer try-catch
        }
      };

      const downloadPdf = (flag = true) => {
        if (!flag) return;
        pdf.save(fileName + ".pdf");
      };

      const downloadJpg = (flag = true) => {
        if (!flag) return;
        const link = document.createElement("a");
        link.href = imgData;
        link.download = fileName + ".jpg";
        link.click();
      };

      // Call the functions with flags
      await sendEmail(sendEmailFlag); // Set to true to enable email sending
      downloadPdf(downloadPdfFlag); // Set to false to disable PDF download
      downloadJpg(downloadJpgFlag); // Set to false to disable JPG download

      setShowModal(false);
    } catch (error) {
      console.error("Error sending email:", error);
      // Show error message to the user
    } finally {
      setIsSending(false);
      // Reset form data to initial values
      setFormData(initialFormData);
      setSelectedPractitioner("");
      setSelectedPractitionerName("");
      setSelectedPractitionerId("");
      setSelectedTypeOfMessage("");
      setSelectedTypeOfMessageName("");
      setIncludeTransactions(false);
      // Remove the temporary container
      document.body.removeChild(tempContainer);
      if (receiptDetailsRef.current) {
        receiptDetailsRef.current.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  return (
    <ChakraProvider theme={theme}>
      <Box
        maxWidth='4xl'
        margin='auto'
        mt={10}
        bg='white'
        boxShadow='lg'
        borderRadius='lg'
        overflow='hidden'
      >
        <Box bg='brand.500' color='white' py={4} px={6} textAlign='center'>
          <Heading
            as='h3'
            size='md'
            fontWeight='bold'
            textTransform='uppercase'
          >
            Receipt Detail
          </Heading>
        </Box>
        <Box as='form' onSubmit={handleSubmit} py={6} px={8}>
          <Box display='flex' justifyContent='center' mb={6}>
            <Image
              src={amataMassageLogo}
              alt='Amata Massage Logo'
              height='100px'
              maxW='150px'
              objectFit='contain'
            />
          </Box>
          <VStack spacing={6} align='stretch'>
            <FormControl isInvalid={errors.clientName}>
              <FormLabel htmlFor='clientName' fontWeight='bold' color="accent.500">
                Client Name
              </FormLabel>
              <Input
                id='clientName'
                name='clientName'
                value={formData.clientName}
                onChange={handleChange}
                placeholder='Enter Client Name'
                borderColor='brand.100'
                _hover={{ borderColor: "brand.500" }}
                _focus={{
                  borderColor: "accent.500",
                  boxShadow: "0 0 0 1px #E1724F",
                }}
              />
              {errors.clientName && (
                <Box color='red.500' fontSize='sm' mt={1}>
                  {errors.clientName}
                </Box>
              )}
            </FormControl>

            <FormControl isInvalid={errors.emailInput}>
              <FormLabel htmlFor='emailInput' fontWeight='bold' color="accent.500">
                Email
              </FormLabel>
              <Input
                id='emailInput'
                name='emailInput'
                value={formData.emailInput}
                onChange={handleChange}
                placeholder='Enter email'
                borderColor='brand.100'
                _hover={{ borderColor: "brand.500" }}
                _focus={{
                  borderColor: "accent.500",
                  boxShadow: "0 0 0 1px #E1724F",
                }}
              />
              {errors.emailInput && (
                <Box color='red.500' fontSize='sm' mt={1}>
                  {errors.emailInput}
                </Box>
              )}
            </FormControl>

            <FormControl>
              <Checkbox
                isChecked={formData.includeAddress}
                onChange={(e) => setFormData({ ...formData, includeAddress: e.target.checked })}
                colorScheme='brand'
              >
                Include Address
              </Checkbox>
            </FormControl>

            {formData.includeAddress && (
              <FormControl isInvalid={errors.clientAddress}>
                <FormLabel htmlFor='clientAddress' fontWeight='bold' color="accent.500">
                  Client Address
                </FormLabel>
                <Input
                  id='clientAddress'
                  name='clientAddress'
                  value={formData.clientAddress}
                  onChange={handleChange}
                  placeholder='Enter client address'
                  borderColor='brand.100'
                  _hover={{ borderColor: "brand.500" }}
                  _focus={{
                    borderColor: "accent.500",
                    boxShadow: "0 0 0 1px #E1724F",
                  }}
                />
                {errors.clientAddress && (
                  <Box color='red.500' fontSize='sm' mt={1}>
                    {errors.clientAddress}
                  </Box>
                )}
              </FormControl>
            )}

            <FormControl isInvalid={errors.dateInput}>
              <FormLabel htmlFor='dateInput' fontWeight='bold' color="accent.500">
                Date Of Service
              </FormLabel>
              <DatePicker
                selected={formData.dateInput}
                onChange={(date) => handleDateChange(date, "dateInput")}
                dateFormat='MM/dd/yyyy'
                showMonthDropdown
                showYearDropdown
                dropdownMode='select'
                customInput={
                  <Input
                    borderColor='brand.100'
                    _hover={{ borderColor: "brand.500" }}
                    _focus={{
                      borderColor: "accent.500",
                      boxShadow: "0 0 0 1px #E1724F",
                    }}
                  />
                }
              />
              {errors.dateInput && (
                <Box color='red.500' fontSize='sm' mt={1}>
                  {errors.dateInput}
                </Box>
              )}
            </FormControl>

            <FormControl isInvalid={errors.invoiceNumber}>
              <FormLabel htmlFor='invoiceNumber' fontWeight='bold' color="accent.500">
                Invoice Number
              </FormLabel>
              <Input
                id='invoiceNumber'
                name='invoiceNumber'
                value={formData.invoiceNumber}
                onChange={handleChange}
                placeholder='Enter invoice number'
                borderColor='brand.100'
                _hover={{ borderColor: "brand.500" }}
                _focus={{
                  borderColor: "accent.500",
                  boxShadow: "0 0 0 1px #E1724F",
                }}
              />
              {errors.invoiceNumber && (
                <Box color='red.500' fontSize='sm' mt={1}>
                  {errors.invoiceNumber}
                </Box>
              )}
            </FormControl>

            <Checkbox
              isChecked={includeTransactions}
              onChange={(e) => setIncludeTransactions(e.target.checked)}
              colorScheme='brand'
            >
              Include Transactions
            </Checkbox>

            <FormControl isInvalid={errors.transactionNumber}>
              <FormLabel htmlFor='transactionNumber' fontWeight='bold' color="accent.500">
                Transaction Number
              </FormLabel>
              <Input
                id='transactionNumber'
                name='transactionNumber'
                value={formData.transactionNumber}
                onChange={handleChange}
                placeholder='Enter transaction number'
                borderColor='brand.100'
                _hover={{ borderColor: "brand.500" }}
                _focus={{
                  borderColor: "accent.500",
                  boxShadow: "0 0 0 1px #E1724F",
                }}
                isDisabled={!includeTransactions}
              />
              {errors.transactionNumber && (
                <Box color='red.500' fontSize='sm' mt={1}>
                  {errors.transactionNumber}
                </Box>
              )}
            </FormControl>

            <FormControl isInvalid={errors.transactionDate}>
              <FormLabel htmlFor='transactionDate' fontWeight='bold' color="accent.500">
                Transaction Date
              </FormLabel>
              <DatePicker
                selected={formData.transactionDate}
                onChange={(date) => handleDateChange(date, "transactionDate")}
                dateFormat='MM/dd/yyyy'
                showMonthDropdown
                showYearDropdown
                dropdownMode='select'
                customInput={
                  <Input
                    borderColor='brand.100'
                    _hover={{ borderColor: "brand.500" }}
                    _focus={{
                      borderColor: "accent.500",
                      boxShadow: "0 0 0 1px #E1724F",
                    }}
                    isDisabled={!includeTransactions}
                  />
                }
              />
              {errors.transactionDate && (
                <Box color='red.500' fontSize='sm' mt={1}>
                  {errors.transactionDate}
                </Box>
              )}
            </FormControl>

            <FormControl isInvalid={errors.transactionType}>
              <FormLabel htmlFor='transactionType' fontWeight='bold' color="accent.500">
                Transaction Type
              </FormLabel>
              <Input
                id='transactionType'
                name='transactionType'
                value={formData.transactionType}
                onChange={handleChange}
                placeholder='Visa...'
                borderColor='brand.100'
                _hover={{ borderColor: "brand.500" }}
                _focus={{
                  borderColor: "accent.500",
                  boxShadow: "0 0 0 1px #E1724F",
                }}
                isDisabled={!includeTransactions}
              />
              {errors.transactionType && (
                <Box color='red.500' fontSize='sm' mt={1}>
                  {errors.transactionType}
                </Box>
              )}
            </FormControl>

            <FormControl isInvalid={errors.transactionAmount}>
              <FormLabel htmlFor='transactionAmount' fontWeight='bold' color="accent.500">
                Transaction Amount
              </FormLabel>
              <Input
                id='transactionAmount'
                name='transactionAmount'
                value={formData.transactionAmount}
                onChange={(e) => handleNumericChange(e)}
                placeholder='Enter transaction amount'
                borderColor='brand.100'
                _hover={{ borderColor: "brand.500" }}
                _focus={{
                  borderColor: "accent.500",
                  boxShadow: "0 0 0 1px #E1724F",
                }}
                isDisabled={!includeTransactions}
              />
              {errors.transactionAmount && (
                <Box color='red.500' fontSize='sm' mt={1}>
                  {errors.transactionAmount}
                </Box>
              )}
            </FormControl>

            <FormControl isInvalid={errors.minutesInput}>
              <FormLabel htmlFor='minutesInput' fontWeight='bold' color="accent.500">
                Minutes
              </FormLabel>
              <Input
                id='minutesInput'
                name='minutesInput'
                value={formData.minutesInput}
                onChange={(e) => handleNumericChange(e, false)}
                placeholder='Enter minutes'
                borderColor='brand.100'
                _hover={{ borderColor: "brand.500" }}
                _focus={{
                  borderColor: "accent.500",
                  boxShadow: "0 0 0 1px #E1724F",
                }}
              />
              {errors.minutesInput && (
                <Box color='red.500' fontSize='sm' mt={1}>
                  {errors.minutesInput}
                </Box>
              )}
            </FormControl>

            <FormControl isInvalid={errors.priceInput}>
              <FormLabel htmlFor='priceInput' fontWeight='bold' color="accent.500">
                Price
              </FormLabel>
              <Input
                id='priceInput'
                name='priceInput'
                value={formData.priceInput}
                onChange={handleNumericChange}
                placeholder='Enter price'
                borderColor='brand.100'
                _hover={{ borderColor: "brand.500" }}
                _focus={{
                  borderColor: "accent.500",
                  boxShadow: "0 0 0 1px #E1724F",
                }}
              />
              {errors.priceInput && (
                <Box color='red.500' fontSize='sm' mt={1}>
                  {errors.priceInput}
                </Box>
              )}
            </FormControl>

            <FormControl isInvalid={errors.practitioner}>
              <FormLabel htmlFor='practitioner' fontWeight='bold' color="accent.500">
                Practitioner
              </FormLabel>
              <Box display='flex'>
                <Select
                  id='practitioner'
                  value={selectedPractitioner}
                  onChange={handlePractitionerChange}
                  borderColor='brand.100'
                  _hover={{ borderColor: "brand.500" }}
                  _focus={{
                    borderColor: "accent.500",
                    boxShadow: "0 0 0 1px #E1724F",
                  }}
                >
                  <option value=''>Select a practitioner</option>
                  {practitioners.map((practitioner) => (
                    <option key={practitioner.id} value={practitioner.id}>
                      {practitioner.name} ({practitioner.practitioner_id})
                    </option>
                  ))}
                </Select>
                <Button
                  ml={2}
                  onClick={() => setShowPractitionerModal(true)}
                  colorScheme='brand'
                  variant='outline'
                >
                  +
                </Button>
              </Box>
              {errors.practitioner && (
                <Box color='red.500' fontSize='sm' mt={1}>
                  {errors.practitioner}
                </Box>
              )}
            </FormControl>

            <FormControl isInvalid={errors.typeOfMessage}>
              <FormLabel htmlFor='typeOfMessage' fontWeight='bold' color="accent.500">
                Type of Massage
              </FormLabel>
              <Box display='flex'>
                <Select
                  id='typeOfMessage'
                  value={selectedTypeOfMessage}
                  onChange={handleTypeOfMessageChange}
                  borderColor='brand.100'
                  _hover={{ borderColor: "brand.500" }}
                  _focus={{
                    borderColor: "accent.500",
                    boxShadow: "0 0 0 1px #E1724F",
                  }}
                >
                  <option value=''>Select a type of massage</option>
                  {typeOfMessages.map((type) => (
                    <option key={type.id} value={type.id}>
                      {type.value}
                    </option>
                  ))}
                </Select>
                <Button
                  ml={2}
                  onClick={() => setShowTypeOfMessageModal(true)}
                  colorScheme='brand'
                  variant='outline'
                >
                  +
                </Button>
              </Box>
              {errors.typeOfMessage && (
                <Box color='red.500' fontSize='sm' mt={1}>
                  {errors.typeOfMessage}
                </Box>
              )}
            </FormControl>

            <FormControl>
              <FormLabel htmlFor="hstRate" fontWeight="bold" color="accent.500">
                HST Rate (%)
              </FormLabel>
              <Input
                id="hstRate"
                name="hstRate"
                value={formData.hstRate}
                onChange={(e) => handleNumericChange(e, false)}
                placeholder="Enter HST rate"
                borderColor="brand.100"
                _hover={{ borderColor: "brand.500" }}
                _focus={{
                  borderColor: "accent.500",
                  boxShadow: "0 0 0 1px #E1724F",
                }}
              />
            </FormControl>

            <Button
              type='submit'
              bg='accent.500'
              color='white'
              _hover={{ bg: 'accent.600' }}
              size='lg'
              width='full'
              mt={6}
            >
              Submit
            </Button>
          </VStack>
        </Box>
      </Box>

      {/* Modal for preview */}
      <Modal isOpen={showModal} onClose={handleCancel} size='4xl'>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader bg="brand.500" color="white">Send Receipt</ModalHeader>
          <ModalBody>
            <Box
              dangerouslySetInnerHTML={{ __html: modalContent }}
              maxHeight='70vh'
              overflowY='auto'
            />
          </ModalBody>
          <ModalFooter>
            <Button
              bg='accent.500'
              color='white'
              _hover={{ bg: 'accent.600' }}
              mr={3}
              onClick={async () => {
                const { pdf } = await pdfForDownload(tempDiv);
                const formattedDate = moment()
                  .tz("America/New_York")
                  .format("YYYYMMDD");
                const clientNameFormatted = formData.clientName.replace(/\s+/g, "");
                const fileName = `${clientNameFormatted}-${formattedDate}_receipt`;
                downloadPdf(pdf, fileName);
              }}
            >
              Download PDF
            </Button>
            <Button
              bg='brand.500'
              color='white'
              _hover={{ bg: 'brand.600' }}
              mr={3}
              onClick={handleSendEmail}
              isLoading={isSending}
              loadingText="Sending..."
            >
              {isSending ? <Spinner size="sm" /> : "Send email"}
            </Button>
            <Button variant='ghost' onClick={handleCancel}>
              Cancel
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Modal for adding/editing practitioners */}
      <Modal
        isOpen={showPractitionerModal}
        onClose={() => setShowPractitionerModal(false)}
        size='xl'
      >
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>
            {editingPractitioner ? "Edit Practitioner" : "Add New Practitioner"}
          </ModalHeader>
          <ModalBody>
            <VStack spacing={4}>
              <Input
                placeholder='Practitioner ID'
                value={
                  editingPractitioner
                    ? editingPractitioner.practitioner_id
                    : newPractitioner.practitioner_id
                }
                onChange={(e) =>
                  editingPractitioner
                    ? setEditingPractitioner({
                        ...editingPractitioner,
                        practitioner_id: e.target.value,
                      })
                    : setNewPractitioner({
                        ...newPractitioner,
                        practitioner_id: e.target.value,
                      })
                }
              />
              <Input
                placeholder='Practitioner Name'
                value={
                  editingPractitioner
                    ? editingPractitioner.name
                    : newPractitioner.name
                }
                onChange={(e) =>
                  editingPractitioner
                    ? setEditingPractitioner({
                        ...editingPractitioner,
                        name: e.target.value,
                      })
                    : setNewPractitioner({
                        ...newPractitioner,
                        name: e.target.value,
                      })
                }
              />
            </VStack>
            <Table variant='simple' mt={4}>
              <Thead>
                <Tr>
                  <Th>ID</Th>
                  <Th>Name</Th>
                  <Th>Actions</Th>
                </Tr>
              </Thead>
              <Tbody>
                {practitioners.map((practitioner) => (
                  <Tr key={practitioner.id}>
                    <Td>{practitioner.practitioner_id}</Td>
                    <Td>{practitioner.name}</Td>
                    <Td>
                      <Button
                        size='sm'
                        colorScheme='blue'
                        mr={2}
                        onClick={() => setEditingPractitioner(practitioner)}
                      >
                        Edit
                      </Button>
                      <Button
                        size='sm'
                        colorScheme='red'
                        onClick={() =>
                          handleDeletePractitioner(practitioner.id)
                        }
                      >
                        Delete
                      </Button>
                    </Td>
                  </Tr>
                ))}
              </Tbody>
            </Table>
          </ModalBody>
          <ModalFooter>
            <Button
              colorScheme='brand'
              mr={3}
              onClick={() =>
                editingPractitioner
                  ? handleUpdatePractitioner(
                      editingPractitioner.id,
                      editingPractitioner
                    )
                  : handleAddPractitioner()
              }
            >
              {editingPractitioner ? "Update" : "Submit"}
            </Button>
            <Button
              variant='ghost'
              onClick={() => {
                setShowPractitionerModal(false);
                setEditingPractitioner(null);
              }}
            >
              Cancel
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Modal for adding/editing type of messages */}
      <Modal
        isOpen={showTypeOfMessageModal}
        onClose={() => setShowTypeOfMessageModal(false)}
        size='xl'
      >
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>
            {editingTypeOfMessage
              ? "Edit Type of Massage"
              : "Add New Type of Massage"}
          </ModalHeader>
          <ModalBody>
            <VStack spacing={4}>
              <Input
                placeholder='Type of Massage'
                value={
                  editingTypeOfMessage
                    ? editingTypeOfMessage.value
                    : newTypeOfMessage
                }
                onChange={(e) =>
                  editingTypeOfMessage
                    ? setEditingTypeOfMessage({
                        ...editingTypeOfMessage,
                        value: e.target.value,
                      })
                    : setNewTypeOfMessage(e.target.value)
                }
              />
            </VStack>
            <Table variant='simple' mt={4}>
              <Thead>
                <Tr>
                  <Th>Type of Massage</Th>
                  <Th>Actions</Th>
                </Tr>
              </Thead>
              <Tbody>
                {typeOfMessages.map((type) => (
                  <Tr key={type.id}>
                    <Td>{type.value}</Td>
                    <Td>
                      <Button
                        size='sm'
                        colorScheme='blue'
                        mr={2}
                        onClick={() => setEditingTypeOfMessage(type)}
                      >
                        Edit
                      </Button>
                      <Button
                        size='sm'
                        colorScheme='red'
                        onClick={() => handleDeleteTypeOfMessage(type.id)}
                      >
                        Delete
                      </Button>
                    </Td>
                  </Tr>
                ))}
              </Tbody>
            </Table>
          </ModalBody>
          <ModalFooter>
            <Button
              colorScheme='brand'
              mr={3}
              onClick={() =>
                editingTypeOfMessage
                  ? handleUpdateTypeOfMessage(
                      editingTypeOfMessage.id,
                      editingTypeOfMessage.value
                    )
                  : handleAddTypeOfMessage()
              }
            >
              {editingTypeOfMessage ? "Update" : "Submit"}
            </Button>
            <Button
              variant='ghost'
              onClick={() => {
                setShowTypeOfMessageModal(false);
                setEditingTypeOfMessage(null);
              }}
            >
              Cancel
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {tempDiv && (
        <Box
          visibility='hidden'
          dangerouslySetInnerHTML={{ __html: tempDiv }}
          ref={contentRef}
        />
      )}
    </ChakraProvider>
  );
};

export default Form;
