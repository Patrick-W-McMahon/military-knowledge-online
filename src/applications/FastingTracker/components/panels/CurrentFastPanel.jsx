import React, { Fragment } from "react";
import * as Dockable from '../../../../components/DockableFrame';
import { Container, ProgressBar, Row, Col } from "react-bootstrap";

import milestones from '../../milestones.json';


const Wrapper = ({children}) => <div id="CurrentFastPanel">{children}</div>;
const CurrentFastPanel = ({ startTime, elapsedMs }) => {
  const ctx = Dockable.useContentContext();
  ctx.setTitle(`Current Fast`);
  ctx.setPreferredSize(200, 250);
  console.log("Current Fast props: ", { startTime, elapsedMs });
  let startTimeData = { date: 'N/A', time: 'N/A', d: 0, h: 0, m: 0, s: 0 };
  let days = 0, hours = 0, minutes = 0, seconds = 0;
  let elapsedHours = 0;
  let maxHours = 0, totalProgress = 0;
  let lastMilestoneHours = 0;
  let nextMilestoneHours = 0;
  let elapsedSinceLast = 0, interval = 0, percentNext = 0;

  // Sort milestones by hours
  //milestones.sort((a, b) => a.hours - b.hours); 
/*
  const [todayDate, setTodaysDate] = useState(new Date());
    setTimeout(() => {// Update Timers
      const now = new Date();
      setTodaysDate(now);
  }, 1000);
*/
  if (startTime !== -1 && startTime !== null) {
    const startDateObj = new Date(startTime);
    startTimeData = {
      date: startDateObj.toLocaleDateString(),
      time: startDateObj.toLocaleTimeString(),
      d: Math.floor(startTime / (1000 * 60 * 60 * 24)),
      h: Math.floor((startTime % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
      m: Math.floor((startTime % (1000 * 60 * 60)) / (1000 * 60)),
      s: Math.floor((startTime % (1000 * 60)) / 1000)
    };

    elapsedHours = elapsedMs / (1000 * 60 * 60);
    days = Math.floor(elapsedMs / (1000 * 60 * 60 * 24));
    hours = Math.floor((elapsedMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    minutes = Math.floor((elapsedMs % (1000 * 60 * 60)) / (1000 * 60));
    seconds = Math.floor((elapsedMs % (1000 * 60)) / 1000);
    maxHours = milestones[milestones.length - 1].hours;
    totalProgress = Math.min((elapsedHours / maxHours) * 100, 100);
    lastMilestoneHours = 0;
    nextMilestoneHours = milestones[milestones.length - 1].hours; // default to final
    for (let i = 0; i < milestones.length; i++) {
        if (elapsedHours >= milestones[i].hours) {
            lastMilestoneHours = milestones[i].hours;
        } else {
            nextMilestoneHours = milestones[i].hours;
            break;
        }
    }
    elapsedSinceLast = elapsedHours - lastMilestoneHours;
    interval = nextMilestoneHours - lastMilestoneHours;
    percentNext = Math.min((elapsedSinceLast / interval) * 100, 100);
  }

  return (
    <Wrapper>
      <Fragment>
        <Container flex="true" fluid>
          <Row>
            <Col md={12}>
              <Container fluid className="panel">
                <Row>
                  <Col>
                    Start time: <span id="fasted-date">{startTime ? `${new Date(startTime).toLocaleDateString()} ${new Date(startTime).toLocaleTimeString()}` : 'Paused'}</span>
                  </Col>
                </Row>
                <Row>
                  <Col>Progress:   <span id="fasted-duration">{`${days||0}d ${hours||0}h ${minutes||0}m ${seconds||0}s`}</span></Col>
                </Row>
              </Container>
              <label>Total Fasting Progress</label>
              <ProgressBar striped animated variant="info" now={totalProgress} label={`${totalProgress}%`} />
              <label>Next Milestones Progress</label>
              <ProgressBar striped animated variant="success" now={percentNext} label={`${percentNext}%`} />
              <ul id="milestones">
                {milestones.map((m, index) => (
                  <li key={index} id={`milestone-${m.hours}`} className={`${m.warning ? 'danger' : ''} ${elapsedHours < m.hours || startTime === null  ? 'locked' : ''}`.trim()} data-alert-shown="false" title={`${m.title}${m.warning ? ' ⚠️' : ''}`}>
                    <div className="milestone-title">{m.title}{m.warning ? <span className='text-danger'> ⚠️(Warning)⚠️</span> : ''}</div>
                    <strong>{m.hours} H</strong> <p>{m.description}</p>
                  </li>
                ))}
              </ul>
            </Col>
          </Row>
        </Container>
      </Fragment>
    </Wrapper>
  );
};

export default CurrentFastPanel;