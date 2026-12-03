import PropTypes from 'prop-types';

const DownloadResolvedYAMLMenuItem = ({
  getComponent,
  editorSelectors,
  onClick,
  onFlattenedClick,
  children = null,
}) => {
  const DropdownMenuItem = getComponent('DropdownMenuItem');
  const DropdownMenuNested = getComponent('DropdownMenuNested');
  const isContentTypeOpenAPI = editorSelectors.selectIsContentTypeOpenAPI();
  const isContentTypeAsyncAPI = editorSelectors.selectIsContentTypeAsyncAPI();
  const isContentTypeJSONSchema202012 = editorSelectors.selectIsContentTypeJSONSchema202012();
  const isContentFormatJSON = editorSelectors.selectIsContentFormatJSON();
  const isContentFormatYAML = editorSelectors.selectIsContentFormatYAML();

  const label = children || 'Download Resolved YAML';

  if (
    !(isContentTypeOpenAPI || isContentTypeAsyncAPI || isContentTypeJSONSchema202012) ||
    !(isContentFormatJSON || isContentFormatYAML)
  ) {
    return null;
  }

  // flattening is supported for OpenAPI only
  if (isContentTypeOpenAPI) {
    return (
      <DropdownMenuNested label={label}>
        <DropdownMenuItem onClick={onClick}>Inlined references</DropdownMenuItem>
        <DropdownMenuItem onClick={onFlattenedClick}>Flattened references</DropdownMenuItem>
      </DropdownMenuNested>
    );
  }

  return <DropdownMenuItem onClick={onClick}>{label}</DropdownMenuItem>;
};

DownloadResolvedYAMLMenuItem.propTypes = {
  getComponent: PropTypes.func.isRequired,
  editorSelectors: PropTypes.shape({
    selectIsContentTypeOpenAPI: PropTypes.func.isRequired,
    selectIsContentTypeAsyncAPI: PropTypes.func.isRequired,
    selectIsContentTypeJSONSchema202012: PropTypes.func.isRequired,
    selectIsContentFormatJSON: PropTypes.func.isRequired,
    selectIsContentFormatYAML: PropTypes.func.isRequired,
  }).isRequired,
  children: PropTypes.node,
  onClick: PropTypes.func.isRequired,
  onFlattenedClick: PropTypes.func.isRequired,
};

export default DownloadResolvedYAMLMenuItem;
