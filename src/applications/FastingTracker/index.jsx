import React, { Fragment, useState, useEffect } from "react";
import { connect } from "react-redux";
import MainLayout from "../../components/layout/MainLayout";
import Seo from "../../components/seo";
import { Container, Nav, NavDropdown, Row, Col, Button, ButtonGroup, Modal, Form } from "react-bootstrap";
import localStore from '../../libs/localStore';
import * as Dockable from '../../components/DockableFrame';
import { ActionSetTimers , ActionGetTimers, ActionCreateTimer, ActionDeleteTimer, ActionLoadFastingData, ActionClearFastingData } from '../../state/reducers/appFastingReducer';
import CurrentFastPanel from "./components/panels/CurrentFastPanel";
import HistoryPanel from "./components/panels/HistoryPanel";

import './app.css';


//const dockState = Dockable.useDockable(s => {});

const initalState = {
  startTime: null,
  elapsedMs: 0,
  fasts: []
}

let fastingInterval = null;
/*
const ClearData = () => {
    if (window.confirm("Are you sure you want to clear all data? This action cannot be undone.")) {
      fs.clearData(targetSystemCode);
      window.location.reload();
    }
  };

const LoadData = (data) => {};
*/
//const { timers=[] } = state;



const applicationName = "Fasting Tracker";
const targetSystemCode = "FASTING_TRACKER";
const fileNameStr = "MKO_APP_Fasting_Tracker.dat";
const AppView = ({ selectedContentPanel, GetTimer, timers, fasts }) => {
  const [state, setState] = useState(initalState);
  const [showModal, setShowModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState("");
  
  useEffect(() => {
    GetTimer();
  }, [GetTimer]);

  // Effect to handle the timer update
  useEffect(() => {
    if (state.startTime && !fastingInterval) {
      fastingInterval = setInterval(() => {
        setState(prevState => {
          if (!prevState.startTime) return prevState;
          const now = Date.now();
          const elapsedMs = now - prevState.startTime;
          return { ...prevState, elapsedMs };
        });
      }, 1000);
    }
    
    return () => {
      if (fastingInterval) {
        clearInterval(fastingInterval);
        fastingInterval = null;
      }
    };
  }, [state.startTime]);
  //const fs = new localStore();

  const dockState = Dockable.useDockable(s => {
    const { elapsedMs, startTime } = state;
    const { createDockedPanel, DockMode } = Dockable;
    const { Full, Left, Right } = DockMode;
    const { rootPanel } = s;
    createDockedPanel(s, rootPanel, Full, <HistoryPanel/>);
    createDockedPanel(s, rootPanel, Left, <CurrentFastPanel startTime={startTime} elapsedMs={elapsedMs} />);
  });

  const startFasting = () => {
    setShowModal(true);
  };

  const handleModalStart = () => {
    let timer = selectedDate ? new Date(selectedDate) : new Date();
    const startTime = timer.getTime();
    setState({ ...state, startTime });
    setShowModal(false);
    setSelectedDate("");
    console.log("Fasting started with date", timer);
  };

  const startquickFasting = () => {
    const timer = new Date();
    const startTime = timer.getTime();
    setState(prev => ({ ...prev, startTime }));
    console.log("Fasting quick started", timer);
  };

  const stopFasting = () => {
    const { startTime, elapsedMs, fasts = [] } = state;
    if (startTime) {
      const endTime = Date.now();
      const durationMs = endTime - startTime;
      const fastRecord = {
        id: Date.now(),
        startTime,
        endTime,
        durationMs
      };
      setState({
        ...state,
        startTime: null,
        elapsedMs: 0,
        fasts: [...fasts, fastRecord]
      });
      console.log("Fasting stopped and recorded", fastRecord);
    } else {
      setState({
        ...state,
        startTime: null,
        elapsedMs: 0
      });
      console.log("Fasting stopped (no record)");
    }
  };

  const { startTime } = state;
  return (
    <Fragment>
      <Seo title={applicationName} />
      <MainLayout activePos={-1} nonScroll noSidePanel subTitle={applicationName}>
        <MainLayout.Navigation>
          <Nav className="me-auto">
              <NavDropdown title="File">
                  <NavDropdown.Item onClick={() => {}/*ClearData()*/}>Clear Data</NavDropdown.Item>
                  <NavDropdown.Item onClick={() => {}/*fs.importFile(LoadData, targetSystemCode)*/}>Load Data</NavDropdown.Item>
                  <NavDropdown.Item  onClick={() => {}/*fs.exportFile(timers, fileNameStr, targetSystemCode)*/}>Export Data</NavDropdown.Item>
              </NavDropdown>
              <NavDropdown title="Run">
                <NavDropdown.Item disabled={startTime !== null} onClick={() => startFasting()}>Start Fast</NavDropdown.Item>
                <NavDropdown.Item disabled={startTime !== null} onClick={() => startquickFasting()}>Quick Start</NavDropdown.Item>
                <NavDropdown.Divider />
                <NavDropdown.Item disabled={startTime === null} onClick={() => stopFasting()}>Stop Fast</NavDropdown.Item>
              </NavDropdown>
          </Nav>
        </MainLayout.Navigation>
        <Container fluid>
          <Row>
            <Col md={12} className={`body-page dock-frame`}>
              <Dockable.Container state={{ ...dockState, ...state }}/>
            </Col>
          </Row>
        </Container>
      </MainLayout>
      {showModal !== false ? (
          <div className="dialog-wrapper">
              <dialog className="modal start-timer-modal" open>
                  <header className="modal-header">
                      <h1>Select Start Date & Time</h1>
                      <button type="button" className="btn-close" aria-label="Close" onClick={() => setShowModal(false)}><i className="fas fa-times"></i></button>
                  </header>
                  <div className="modal-body">
                    <Form>
                      <Form.Group controlId="fastStartDate">
                        <Form.Label>Start Date & Time</Form.Label>
                        <Form.Control type="datetime-local" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} />
                      </Form.Group>
                    </Form>
                  </div>
                  <div className="modal-footer">
                      <Button variant="primary" size="sm" onClick={handleModalStart} disabled={!selectedDate}>Start Fast</Button>
                  </div>
              </dialog>
          </div>
      ) : null}
    </Fragment>
  );
}

AppView.propTypes = {};

const mapStateToProps = (state, props) => {
  const { timers = [], fasts = [] } = state.appFasting || {};
  return { 
    timers,
    fasts
  };
};

const mapDispatchToProps = (dispatch, ownProps) => {
  return ({
    GetTimer: () => ActionGetTimers(dispatch)
  });
}

export default connect(mapStateToProps, mapDispatchToProps)(AppView);