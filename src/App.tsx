import React from 'react';
import './App.css';
import { Container, Row, Col } from 'react-bootstrap';

import { Route, Routes } from 'react-router-dom';

import Navigation from './components/Navigation';
import Home from './pages/Home';
import CV from './pages/CV';
import Contact from './pages/Contact';

const App: React.FC = () => {
  return (
    <>
    
    <Container fluid>
      {/* title/subtitle */}
      <Row className="" style={{ paddingTop: "2em" }}>
        <Col className="text-center">
          <h1>Jordan Barrilleaux</h1>
          <h2 className="">Portfolio</h2>
        </Col>
      </Row>

      {/* nav bar */}
      <Row className="" style={{padding:"4em"}}>
        <Col>
          <Navigation></Navigation>
        </Col>
      </Row>
      
      <Routes>
        <Route path="/pages/CV" element={<CV/>} />
        <Route path="/pages/Contact" element={<Contact/>} />
        <Route path="/pages/Home" element={<Home/>} />
        <Route path="/" element={<Home/>} />
        <Route path="*" element={<>404 not found</>} />
      </Routes>

    </Container>  

    {/* <!-- Footer --> */}
    <Container fluid style={{backgroundColor:"lightgray"}}>
      <Row style={{}}>
        <Col className="text-center" style={{ paddingTop:"2em", paddingBottom:"2em"}}> 
            <a href="https://www.linkedin.com/in/jordan-barrilleaux-926b27155/" style={{}}>
              <img alt="linked in logo" src="https://content.linkedin.com/content/dam/me/business/en-us/amp/brand-site/v2/bg/LI-Bug.svg.original.svg"/>
            </a>
        </Col>
      </Row>
    </Container>

</>
  
  );
}

export default App;
