import React, { Fragment, useState, useEffect } from "react";
import { connect } from "react-redux";
import MainLayout from "../../components/layout/MainLayout";
import Seo from "../../components/seo";
import { Container, Nav, NavDropdown, Row, Col, Button, ButtonGroup, Modal, Form } from "react-bootstrap";
import localStore from '../../libs/localStore';
import * as Dockable from '../../components/DockableFrame';
import { ActionSetTimers , ActionGetTimers, ActionCreateTimer, ActionDeleteTimer, ActionLoadFastingData, ActionClearFastingData } from '../../state/reducers/appAccountsReducer';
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
const AppView = ({ selectedContentPanel, GetTimer }) => {
  const [state, setState] = useState(initalState);
  const [showModal, setShowModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState("");
  useEffect(() => {
    GetTimer();
  }, [GetTimer]);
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
    if (fastingInterval) clearInterval(fastingInterval);
    fastingInterval = setInterval(updateProgress, 1000);
    console.log("Fasting started with date", timer);
  };

  const startquickFasting = () => {
    const timer = new Date();
    const startTime = timer.getTime();
    setState(prev => {
      const newState = { ...prev, startTime }; 
      // Start interval after state is set
      if (fastingInterval) clearInterval(fastingInterval);
      fastingInterval = setInterval(() => updateProgress(), 1000);
      console.log("Fasting quick started", timer);
      return newState;
    });
  };

  const stopFasting = () => {
    if (fastingInterval) {
      clearInterval(fastingInterval);
      fastingInterval = null;
    }
    const { fastingTimer, startTime, now, fasts = [] } = state;
    if (fastingTimer && startTime) {
      const endTime = now || new Date();
      const durationMs = endTime - startTime;
      const fastRecord = {
        startTime,
        endTime,
        durationMs
      };
      setState({
        ...state,
        fastingTimer: null,
        startTime: null,
        elapsedMs: 0,
        fasts: [...fasts, fastRecord]
      });
      console.log("Fasting stopped and recorded", fastRecord);
    } else {
      setState({
        ...state,
        fastingTimer: null,
        startTime: null,
        elapsedMs: 0
      });
      console.log("Fasting stopped (no record)");
    }
  };

  const updateProgress = () => {
    const { startTime } = state;
    //if (!startTime) return;
    const now = Date.now();
    const elapsedMs = now - startTime;
    console.log("Updating progress, startTime:", startTime);
    console.log("Updating progress, elapsedMs:", elapsedMs);
    console.log("State in updateProgress:", state);
    //setState(prev => ({ ...prev, elapsedMs }));
    setState({...state, elapsedMs });// Force re-render 
  }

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
  return { };
};

const mapDispatchToProps = (dispatch, ownProps) => {
  return ({
    GetTimer: () => ActionGetTimers(dispatch)
  });
}

export default connect(mapStateToProps, mapDispatchToProps)(AppView);