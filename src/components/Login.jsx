import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Checkbox,
  Flex,
  FormControl,
  FormLabel,
  Heading,
  Input,
  VStack,
  Text,
  ChakraProvider,
  extendTheme,
  Image,
} from '@chakra-ui/react';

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

const Login = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const savedUsername = localStorage.getItem('username');
    if (savedUsername) {
      setUsername(savedUsername);
      onLogin();
    }
  }, [onLogin]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const validUsername = import.meta.env.VITE_USERNAME;
    const validPassword = import.meta.env.VITE_PASSWORD;

    if (username === validUsername && password === validPassword) {
      if (rememberMe) {
        localStorage.setItem('username', username);
      }
      onLogin();
    } else {
      setError('Incorrect username or password');
    }
  };

  return (
    <ChakraProvider theme={theme}>
      <Flex minHeight="100vh" width="full" align="center" justifyContent="center" bg="gray.50">
        <Box 
          borderWidth={2}
          borderRadius="lg"
          p={8}
          width="full"
          maxWidth="400px"
          boxShadow="2xl"
          bg="white"
          borderColor="brand.500"
        >
          <VStack spacing={6} align="center" w="full">
            <Image src={amataMassageLogo} alt="Amata Massage Logo" maxW="200px" mb={4} />
            <Heading color="accent.500" size="xl">Welcome Back</Heading>
            <Text color="gray.600">Enter your credentials to access your account</Text>
            {error && <Text color="red.500">{error}</Text>}
            
            <FormControl>
              <FormLabel color="accent.500">Username</FormLabel>
              <Input 
                type="text" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                borderColor="brand.100"
                _hover={{ borderColor: "brand.500" }}
                _focus={{ borderColor: "accent.500", boxShadow: "0 0 0 1px #E1724F" }}
              />
            </FormControl>

            <FormControl>
              <FormLabel color="accent.500">Password</FormLabel>
              <Input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                borderColor="brand.100"
                _hover={{ borderColor: "brand.500" }}
                _focus={{ borderColor: "accent.500", boxShadow: "0 0 0 1px #E1724F" }}
              />
            </FormControl>

            <Checkbox 
              colorScheme="orange"
              isChecked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            >
              Remember me
            </Checkbox>

            <Button 
              width="full"
              bg="accent.500"
              color="white"
              _hover={{ bg: "accent.600" }}
              onClick={handleSubmit}
              size="lg"
            >
              Sign In
            </Button>
          </VStack>
        </Box>
      </Flex>
    </ChakraProvider>
  );
};

export default Login;