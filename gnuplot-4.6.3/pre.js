self.addEventListener('message', function(e) {
  var data = e.data;
  if (!data) return;
  var cmd = data['cmd'];
  var transaction = data['transaction'];
  var name = data['name'];
  var content = data['content'];
  var result = {
    transaction: transaction
  };
  switch (cmd) {
    case 'run':
      try {
        shouldRunNow = true;
        if (content)
          Module.run(content);
        else
          Module.run();
      } catch(err) {
        
        Module.printErr('Exit called, reset state.');
        gnuplot_create();
      };
      result['content'] = 'FINISH';
      self.postMessage(result);  
      break;
      
    case 'putFile':
      if (FS.findObject(name))
        FS.deleteFile(name);
      var arrc = content;
      if (typeof(content) == "string")
        arrc = intArrayFromString(content, true);
      FS.createFile('/', name, arrc, true, true);
      result['content'] = 'OK';
      self.postMessage(result);
      break;

    case 'getFile':
      result['content'] = FS.readFile(name) || 0;
      self.postMessage(result);
      break;

    default:
      result['content'] = 'unknown cmd';
      self.postMessage(result);
  };
}, false);


var Module = {
    'noInitialRun': true,
    print: function(text) {
        self.postMessage({'transaction': -1, 'content': text});
    },
    printErr: function(text) {
        self.postMessage({'transaction': -2, 'content': text});
    },
  
};
function gnuplot_create() {
