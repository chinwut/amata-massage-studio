import React, { useState, useRef } from 'react';
import {
  Box,
  Button,
  Checkbox,
  Container,
  Flex,
  FormControl,
  FormLabel,
  Heading,
  Input,
  Table,
  Tbody,
  Td,
  Text,
  Tr,
  VStack,
  useColorModeValue,
  useBreakpointValue,
} from '@chakra-ui/react';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import SignatureCanvas from 'react-signature-canvas';
import { toPng } from 'html-to-image';
import jsPDF from 'jspdf';
import moment from 'moment-timezone';
import { extendTheme, ChakraProvider } from '@chakra-ui/react';

import amataMassageLogo from "../assets/amata-logo_processed.png";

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
  },
  styles: {
    global: {
      body: {
        bg: 'gray.50',
      },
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

const ConsentForm = () => {
  const [formData, setFormData] = useState({
    name: '',
    innerThigh: false,
    innerThighReason: '',
    buttocks: false,
    buttocksReason: '',
    chestWall: false,
    chestWallReason: '',
    breastTissue: false,
    breastTissueReason: '',
    date: moment().tz('America/New_York').toDate(),
    therapistName: '',
    therapistDate: null,
  });
  const [signature, setSignature] = useState(null);
  const [therapistSignature, setTherapistSignature] = useState(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const sigCanvas = useRef({});
  const therapistSigCanvas = useRef({});
  const targetRef = useRef(null);

  const isMobile = useBreakpointValue({ base: true, md: false });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prevData => ({
      ...prevData,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleDateChange = (date, fieldName) => {
    setFormData({ ...formData, [fieldName]: moment(date).tz('America/New_York').toDate() });
  };
  const handleSubmit = (e) => {
    e.preventDefault();
    if (sigCanvas.current.isEmpty()) {
      alert('Please provide client signatures');
      return;
    }
    setSignature(sigCanvas.current.getTrimmedCanvas().toDataURL('image/png'));
    setTherapistSignature(therapistSigCanvas.current.getTrimmedCanvas().toDataURL('image/png'));
    setIsSubmitted(true);
  };

  const handleSaveToPDF = async () => {
    const element = targetRef.current;
    const padding = 70;
    const fixedWidth = 900; // Set fixed width to 1000px
    
    // Temporarily hide the buttons and apply PDF styles
    const buttons = element.querySelectorAll('button');
    buttons.forEach(button => button.style.display = 'none');
    element.classList.add('pdf-content');

    const options = {
      quality: 2,
      scale: 2,
      width: fixedWidth,
      height: (fixedWidth / element.offsetWidth) * element.offsetHeight,
      style: {
        padding: `${padding}px`,
        boxSizing: 'content-box',
      },
    };
    
    const canvas = await toPng(element, options);
      
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'px',
      format: [options.width, options.height],
      hotfixes: ['px_scaling'],
    });

    pdf.addImage(canvas, 'PNG', 0, 0, options.width, options.height);
    
    // Restore the buttons and remove PDF styles
    buttons.forEach(button => button.style.display = '');
    element.classList.remove('pdf-content');

    const clientName = formData.name.replace(/\s+/g, '');
    const dateNow = moment().tz('America/New_York').format('YYYY-MM-DD');
    const fileName = `${clientName}_${dateNow}_consent.pdf`;
    pdf.save(fileName);
  };

  const handleClear = (canvasRef) => {
    canvasRef.current.clear();
  };

  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const anySensitiveAreaSelected = formData.innerThigh || formData.buttocks || formData.chestWall || formData.breastTissue;
  const anySensitiveAreaReason = formData.innerThighReason || formData.buttocksReason || formData.chestWallReason || formData.breastTissueReason;
  const renderLogo = () => (
    <Flex justifyContent="center" width="100%" mb={4}>
      <img src={amataMassageLogo} alt="Amata Massage Logo" height="40px" style={{ maxWidth: '150px', objectFit: 'contain' }} />
    </Flex>
  );

  const renderForm = () => (
    <form onSubmit={handleSubmit}>
      <VStack spacing={6} align="stretch">
        {renderLogo()}
        <Heading size="lg" color="accent.500">Written Consent for Treatment of Sensitive Areas</Heading>
        <FormControl isRequired>
          <FormLabel color="accent.500">Client's Full Name</FormLabel>
          <Input
            name="name"
            value={formData.name}
            onChange={handleChange}
            borderColor="brand.100"
            _hover={{ borderColor: "brand.500" }}
            _focus={{ borderColor: "accent.500", boxShadow: "0 0 0 1px #E1724F" }}
          />
        </FormControl>
        <Heading size="md">Written Consent for the Treatment of Sensitive Areas</Heading>
        <Text>
          When the treatment of sensitive areas is indicated during the course of a massage therapy treatment and/or treatment
          plan, it is important that you, the client, fully understand the nature and purpose of this treatment. In addition to our
          discussion about the treatment and/or treatment plan, this written consent form will act as a record of that discussion.
          If you have any questions, either during our discussion or while completing this form, please do not hesitate to ask.
        </Text>
        

        
        <Text>
          I, {(formData.name ? formData.name : '{Client name}')}, have discussed the treatment and/or treatment plan with my massage therapist. 
          During this discussion, the benefits, risks and side effects, areas to be treated, positioning and 
          draping (covering) to be used have been explained to me.
        </Text>
        <Text>I understand the following sensitive areas will be treated for the following reasons:</Text>

        <Box overflowX="auto">
          <Table variant="simple" size={isMobile ? "sm" : "md"} className="bordered-table">
            <Tbody>
              <Tr>
                <Td>Sensitive Area</Td>
                <Td>Clinical indication for Treatment</Td>
              </Tr>
              <Tr>
                <Td>
                  <Checkbox name="innerThigh" isChecked={formData.innerThigh} onChange={handleChange}>
                    Inner thigh
                  </Checkbox>
                </Td>
                <Td>
                  <Input
                    name="innerThighReason"
                    value={formData.innerThighReason}
                    onChange={handleChange}
                    isDisabled={!formData.innerThigh}
                    bg={formData.innerThigh ? "white" : "gray.100"}
                    _disabled={{ opacity: 0.6, cursor: "not-allowed" }}
                  />
                </Td>
              </Tr>
              <Tr>
                <Td>
                  <Checkbox name="buttocks" isChecked={formData.buttocks} onChange={handleChange}>
                    Buttocks (gluteal muscles)
                  </Checkbox>
                </Td>
                <Td>
                  <Input
                    name="buttocksReason"
                    value={formData.buttocksReason}
                    onChange={handleChange}
                    isDisabled={!formData.buttocks}
                    bg={formData.buttocks ? "white" : "gray.100"}
                    _disabled={{ opacity: 0.6, cursor: "not-allowed" }}
                  />
                </Td>
              </Tr>
              <Tr>
                <Td>
                  <Checkbox name="chestWall" isChecked={formData.chestWall} onChange={handleChange}>
                    Chest wall musculature
                  </Checkbox>
                </Td>
                <Td>
                  <Input
                    name="chestWallReason"
                    value={formData.chestWallReason}
                    onChange={handleChange}
                    isDisabled={!formData.chestWall}
                    bg={formData.chestWall ? "white" : "gray.100"}
                    _disabled={{ opacity: 0.6, cursor: "not-allowed" }}
                  />
                </Td>
              </Tr>
              <Tr>
                <Td>
                  <Checkbox name="breastTissue" isChecked={formData.breastTissue} onChange={handleChange}>
                    Breast tissue
                  </Checkbox>
                </Td>
                <Td>
                  <Input
                    name="breastTissueReason"
                    value={formData.breastTissueReason}
                    onChange={handleChange}
                    isDisabled={!formData.breastTissue}
                    bg={formData.breastTissue ? "white" : "gray.100"}
                    _disabled={{ opacity: 0.6, cursor: "not-allowed" }}
                  />
                </Td>
              </Tr>
            </Tbody>
          </Table>
        </Box>

        <Text>
          If I have consented to breast massage, I understand that the nipples and areolas of my breasts 
          will not be touched during the treatment.
        </Text>
        <Text>
          I have had the opportunity to ask questions about the above information and I know I can ask any 
          questions that I have, as a result of the treatment or further discussion, at a later date. I also 
          understand that I can alter or withdraw my consent for this treatment and/or treatment plan at any 
          time during this or any other treatment.
        </Text>
        <Text>
          It is with the above understanding that I consent for the treatment of the sensitive areas as indicated.
        </Text>

        <FormControl>
          <FormLabel>Client&apos;s Signature</FormLabel>
          <Box border="1px" borderColor={borderColor} p={2}>
            <SignatureCanvas
              ref={sigCanvas}
              canvasProps={{
                width: isMobile ? 300 : 700,
                height: isMobile ? 150 : 200,
                className: 'signature-canvas'
              }}
            />
          </Box>
          <Button mt={2} onClick={() => handleClear(sigCanvas)} size={isMobile ? "sm" : "md"}>Clear Signature</Button>
        </FormControl>

        <FormControl>
          <FormLabel>Date</FormLabel>
          <DatePicker
          selected={formData.date}
          onChange={(date) => handleDateChange(date, 'date')}
          className={`shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline ${isMobile ? 'text-sm' : ''}`}
          dateFormat="MM/dd/yyyy"
          showMonthDropdown
          showYearDropdown
          dropdownMode="select"
          
        />
        </FormControl>

        <FormControl isRequired>
          <FormLabel>Therapist&apos;s Full Name</FormLabel>
          <Input name="therapistName" value={formData.therapistName} onChange={handleChange} />
        </FormControl>

        <FormControl>
          <FormLabel>Therapist&apos;s Signature</FormLabel>
          <Box border="1px" borderColor={borderColor} p={2}>
            <SignatureCanvas
              ref={therapistSigCanvas}
              canvasProps={{
                width: isMobile ? 300 : 700,
                height: isMobile ? 150 : 200,
                className: 'signature-canvas'
              }}
            />
          </Box>
          <Button mt={2} onClick={() => handleClear(therapistSigCanvas)} size={isMobile ? "sm" : "md"}>Clear Signature</Button>
        </FormControl>

        <FormControl>
          <FormLabel>Date</FormLabel>
          <DatePicker
            selected={formData.therapistDate}
            onChange={(date) => handleDateChange(date, 'therapistDate')}
            className={`shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline ${isMobile ? 'text-sm' : ''}`}
            dateFormat="MM/dd/yyyy"
            showMonthDropdown
            showYearDropdown
            dropdownMode="select"
          placeholderText="Select a date"  // Add this line to show a placeholder
          />
        </FormControl>

        <Flex justify="flex-end" mt={6}>
          <Button colorScheme="gray" mr={3} size="lg">Cancel</Button>
          <Button 
            type="submit" 
            bg="accent.500" 
            color="white" 
            size="lg" 
            _hover={{ bg: "accent.600" }}
          >
            Submit
          </Button>
        </Flex>
      </VStack>
    </form>
  );

  const renderReview = () => (
    <>
      <VStack spacing={6} align="stretch" ref={targetRef} className="pdf-content">
        {renderLogo()}
        <Heading size="lg" color="brand.700" className="pdf-heading">Written Consent for Treatment of Sensitive Areas</Heading>
        <Text className="pdf-text">
          When the treatment of sensitive areas is indicated during the course of a massage therapy treatment and/or treatment
          plan, it is important that you, the client, fully understand the nature and purpose of this treatment. In addition to our
          discussion about the treatment and/or treatment plan, this written consent form will act as a record of that discussion.
          If you have any questions, either during our discussion or while completing this form, please do not hesitate to ask.
        </Text>
        <Text className="pdf-text">
          I, {formData.name}, have discussed the treatment and/or treatment plan with my massage therapist. 
          During this discussion, the benefits, risks and side effects, areas to be treated, positioning and 
          draping (covering) to be used have been explained to me.
        </Text>
        {anySensitiveAreaSelected ? (
          <>
            <Text className="pdf-text">I understand the following sensitive areas will be treated for the following reasons:</Text>
            <Box overflowX="auto">
          <Table variant="simple" size={isMobile ? "sm" : "md"} className="bordered-table">
            <Tbody>
              <Tr>
                <Td fontWeight="bold" className="pdf-text">Sensitive Area</Td>
                {anySensitiveAreaReason && (
                  <Td fontWeight="bold" className="pdf-text">Clinical indication for Treatment</Td>
                )}
              </Tr>
              {formData.innerThigh && (
                <Tr>
                  <Td className="pdf-text">Inner thigh</Td>
                  {anySensitiveAreaReason && (
                    <Td className="pdf-text">{formData.innerThighReason}</Td>
                  )}
                </Tr>
              )}
              {formData.buttocks && (
                <Tr>
                  <Td className="pdf-text">Buttocks (gluteal muscles)</Td>
                  {anySensitiveAreaReason && (
                    <Td className="pdf-text">{formData.buttocksReason}</Td>
                  )}
                </Tr>
              )}
              {formData.chestWall && (
                <Tr>
                  <Td className="pdf-text">Chest wall musculature</Td>
                  {anySensitiveAreaReason && (
                    <Td className="pdf-text">{formData.chestWallReason}</Td>
                  )}
                </Tr>
              )}
              {formData.breastTissue && (
                <Tr>
                  <Td className="pdf-text">Breast tissue</Td>
                  {anySensitiveAreaReason && (
                    <Td className="pdf-text">{formData.breastTissueReason}</Td>
                  )}
                </Tr>
              )}
            </Tbody>
          </Table>
        </Box>
        </>
        ) : (
          <>  </>
        )}
              
        <Text className="pdf-text">
          If I have consented to breast massage, I understand that the nipples and areolas of my breasts 
          will not be touched during the treatment.
        </Text>
        <Text className="pdf-text">
          I have had the opportunity to ask questions about the above information and I know I can ask any 
          questions that I have, as a result of the treatment or further discussion, at a later date. I also 
          understand that I can alter or withdraw my consent for this treatment and/or treatment plan at any 
          time during this or any other treatment.
        </Text>
        <Text className="pdf-text">
          It is with the above understanding that I consent for the treatment of the sensitive areas as indicated.
        </Text>
        <Box mt={7}>
          <Text fontWeight="bold" className="pdf-text">Client&apos;s Signature:</Text>
          <img src={signature} alt="Client&apos;s Signature" />
        </Box>
        <Text className="pdf-text"><strong>Date:</strong> {moment(formData.date).format('MM/DD/YYYY')}</Text>

        <Box mt={3}>
          <Text fontWeight="bold" className="pdf-text">Therapist&apos;s Signature:</Text>
          {therapistSignature !== 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAAXNSR0IArs4c6QAAAAtJREFUGFdjYAACAAAFAAGq1chRAAAAAElFTkSuQmCC' ? (
            <img src={therapistSignature} alt="Therapist's Signature" />
          ) : (
            <Box height="100px" border="1px dashed" borderColor="gray.300" />
          )}
        </Box>
        <Box mt={7}>
          <Text fontWeight="bold" className="pdf-text">Therapist&apos;s Name:</Text>
          <Text className="pdf-text">{formData.therapistName}</Text>
        </Box>
        <Text className="pdf-text"><strong>Date:</strong> {formData.therapistDate ? moment(formData.therapistDate).format('MM/DD/YYYY') : ''}</Text>
      </VStack>
      {isSubmitted && (
        <Flex justify="flex-end" mt={6}>
          <Button onClick={() => setIsSubmitted(false)} colorScheme="gray" mr={3} size="lg">
            Back to Edit
          </Button>
          <Button onClick={handleSaveToPDF} bg="gold.500" color="black" size="lg" _hover={{ bg: "yellow.400" }}>
            Save to PDF
          </Button>
        </Flex>
      )}
    </>
  );

  return (
    <ChakraProvider theme={theme}>
      <Container maxW={isMobile ? "100%" : "container.xl"} py={isMobile ? 4 : 10}>
        <Box 
          bg="white" 
          shadow="xl" 
          rounded="lg" 
          p={isMobile ? 4 : 8} 
          borderWidth={2} 
          borderColor="brand.500"
        >
          {isSubmitted ? renderReview() : renderForm()}
        </Box>
      </Container>
    </ChakraProvider>
  );
};

export default ConsentForm;