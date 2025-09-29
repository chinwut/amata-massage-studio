import { useState } from 'react';
import { HashRouter as Router, Route, Routes, Link, Navigate, useLocation } from 'react-router-dom';
import {
  ChakraProvider,
  Box,
  Flex,
  Button,
  HStack,
  IconButton,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  useDisclosure,
  Image,
  Heading,
  extendTheme,
} from '@chakra-ui/react';
import { HamburgerIcon } from '@chakra-ui/icons';
import Form from './components/Form';
import Login from './components/Login';
import './App.css';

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
});

function NavBar() {
  const location = useLocation();
  const { isOpen, onToggle } = useDisclosure();

  const menuItems = [
    { path: '/receipt', label: 'Receipt' },
    // { path: '/consent-form', label: 'Consent Form' },
  ];

  return (
    <Box as="nav" bg="white" boxShadow="md" py={3}>
      <Flex maxW="container.xl" mx="auto" px={4} align="center" justify="space-between">
        {/* <Image src={amataMassageLogo} alt="bodySoothe Logo" height="40px" maxW="150px" objectFit="contain" /> */}
        <Heading as="h3" size="md" fontWeight="bold" textTransform="uppercase" color="brand.500">Amata Massage</Heading>
        <HStack spacing={4} display={{ base: 'none', md: 'flex' }}>
          {menuItems.map((item) => (
            <Button
              key={item.path}
              as={Link}
              to={item.path}
              bg={location.pathname === item.path ? 'accent.500' : 'transparent'}
              color={location.pathname === item.path ? 'white' : 'accent.500'}
              _hover={{ bg: 'brand.100', color: 'accent.600' }}
              size="md"
              fontWeight="medium"
              borderRadius="full"
            >
              {item.label}
            </Button>
          ))}
        </HStack>

        <Box display={{ base: 'block', md: 'none' }}>
          <Menu>
            <MenuButton
              as={IconButton}
              icon={<HamburgerIcon />}
              variant="outline"
              aria-label="Options"
              borderColor="accent.500"
              color="accent.500"
            />
            <MenuList>
              {menuItems.map((item) => (
                <MenuItem
                  key={item.path}
                  as={Link}
                  to={item.path}
                  bg={location.pathname === item.path ? 'brand.50' : 'transparent'}
                  _hover={{ bg: 'brand.100' }}
                >
                  {item.label}
                </MenuItem>
              ))}
            </MenuList>
          </Menu>
        </Box>
      </Flex>
    </Box>
  );
}

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const handleLogin = () => {
    setIsLoggedIn(true);
  };

  return (
    <ChakraProvider theme={theme}>
      <Router>
        <div className="App">
          {isLoggedIn && <NavBar />}
          <main>
            <Routes>
              <Route path="/login" element={!isLoggedIn ? <Login onLogin={handleLogin} /> : <Navigate to="/receipt" />} />
              <Route path="/receipt" element={isLoggedIn ? <Form /> : <Navigate to="/login" />} />
              {/* <Route path="/consent-form" element={isLoggedIn ? <ConsentForm /> : <Navigate to="/login" />} /> */}
              <Route path="/" element={<Navigate to={isLoggedIn ? "/receipt" : "/login"} />} />
            </Routes>
          </main>
        </div>
      </Router>
    </ChakraProvider>
  );
}

export default App;