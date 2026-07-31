//basic callback example

function orderfood(callback){
    console.log("ordered food");
    callback();
}
orderfood(function(){
    console.log("eat!");
})

//error first callback example

function readFile(name,callback){
    if(!name){
        return callback("no file name given");
    }
    callback(null,"file contents here");
}

readFile("notes.txt",function(error,data){
    if(error){
        console.log("Error:",error);
    }else{
        console.log("Got:",data);
    }
});

readFile("",function(error,data)
{
    if(error){
        console.log("Error:",error);
    }else{
        console.log("Got:",data);
    }
});

//callback hell example

function wake(cb){
    console.log("wake");
    cb();
}

function brush(cb){
    console.log("brush");
    cb();
}

function bath(cb){
    console.log("bath");
    cb();
}

wake(function(){
    brush(function(){
        bath(function(){
            console.log("ready!");
        });
    });
});

// fix 1 - named function , no nesting

function wake2(){
    console.log("wake");
    brush2();
}

function brush2(){
    console.log("brush");
    bath2();
}

function bath2(){
    console.log("bath");
    done2();
}
function done2(){
    console.log("ready!");
    
}
wake2();

// fix 2 - promises with .then()

function cook(){
    return new Promise(function(resolve){
        resolve("food ready");
    });
}
cook().then(function(result){
    console.log(result);
});

// fix 3- async/await

function maketea(){
    return new Promise(function(resolve){
        resolve("tea ready");
    });
}
async function servetea(){
    const result= await maketea();
    console.log(result);
}
servetea();

//play-song example

function loadSong(cb) {
  console.log("Loading song");
  cb();
}

function connectSpeaker(cb) {
  console.log("Connecting speaker");
  cb();
}

function adjustVolume(cb) {
  console.log("Adjusting volume");
  cb();
}

loadSong(function() {
  connectSpeaker(function() {
    adjustVolume(function() {
      console.log("Playing!");
    });
  });
});

// fix of play song(named function)

function loadSong2() {
     console.log("Loading song");
      connectSpeaker2(); 
    }
function connectSpeaker2() {
     console.log("Connecting speaker"); 
     adjustVolume2(); 
    }
function adjustVolume2() { 
    console.log("Adjusting volume"); 
    play2(); 
}
function play2() {
     console.log("Playing! "); 
    }

loadSong2();






