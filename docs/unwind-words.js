// Runs the word and sentence search in the background, so the workbench stays responsive.
importScripts('mutate.js', 'words5.js', 'story.js', 'find-words.js');
onmessage = ({ data }) => postMessage({ id: data.id, ...MK.findWords(data) });
