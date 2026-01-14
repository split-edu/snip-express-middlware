const asciiLog = (req, res, next) => {
    if (process.env.MODE === 'dev')
        console.log(`
                    /)
               //
              //
             ((
              \\\\
               ))
              //
          _,-'"._
         /_  ,   \\
         |   '   /
         \\)    ,\\'
         '|      \\
         /   |   )
        /_   ,  /
       /  _  % (
       ) /    ' \\
      /        \\_)
      ),    )_   \\_  ,
     _/    _/%     \\/)
    ('  __/ \\ ___    \\,
     \\   (   \`"-  __  /
      '\\  \\   ((   >  \\
        )  \\   '-.-,_='~~~  ~
       ('  /         ' ~~ ~  ~~ ~~
        `);
    next();
}

module.exports = asciiLog;
