import React, { Fragment } from "react";
import * as Dockable from '../../../../components/DockableFrame';


const Wrapper = ({children}) => <div id="HistoryPanel">{children}</div>;
const HistoryPanel = (props) => {
  const {} = props;
  const ctx = Dockable.useContentContext();
  ctx.setTitle(`Fasting History`);
  ctx.setPreferredSize(200, 250);
  console.log("History props: ", props);

  return (
    <Wrapper>
      <Fragment>
        <div>History Panel</div>
      </Fragment>
    </Wrapper>
  );
};

export default HistoryPanel;