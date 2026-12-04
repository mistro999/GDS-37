function GameObject(obj)
{	
	this.x = canvas.width/2;
	this.y = canvas.height/2;
	this.width = 100;
	this.height = 100;
	this.color = "#ff0000";
	this.force = 1;
	this.ax = 1;
	this.ay = 1;
	this.vx = 0;
	this.vy = 0;
	this.angle = 0;
	this.text = "";
	this.font = "30px monospace";
	this.canJump = false;
	this.jumpHeight = -25;
	
	if(obj !== undefined)
	{
		for(var value in obj)
		{
			if(this[value] !== undefined)
			{
				this[value] = obj[value];
			}
		}
	}

	this.drawRect = function()
	{
		context.save();
			context.fillStyle = this.color;
			context.translate(this.x, this.y);
			context.rotate(this.angle * Math.PI/180);
			context.fillRect((-this.width/2), (-this.height/2), this.width, this.height);
		context.restore();
	}	
	
	this.drawCircle = function()
	{
		context.save();
			context.fillStyle = this.color;
			context.beginPath();
			context.translate(this.x, this.y);
			context.arc(0, 0, this.radius(), 0, 360 * Math.PI/180, true);
			context.closePath();
			context.fill();
		context.restore();
	}

	// Draws the triangular Bounce Pad shown in Panels 2, 3, and 4
	this.drawTriangle = function()
	{
		context.save();
			context.fillStyle = this.color;
			context.translate(this.x, this.y);
			context.rotate(this.angle * Math.PI/180);
			context.beginPath();
			context.moveTo(0, -this.height/2);
			context.lineTo(this.width/2, this.height/2);
			context.lineTo(-this.width/2, this.height/2);
			context.closePath();
			context.fill();
		context.restore();
	}

	// Draws the spiked enemy hazard shown in Panels 3 and 4
	this.drawSpikedCircle = function(spikes)
	{
		var numSpikes = spikes || 8;
		var outerR = this.radius();
		var innerR = outerR * 0.65;

		context.save();
			context.fillStyle = this.color;
			context.translate(this.x, this.y);
			context.rotate(this.angle * Math.PI/180);
			context.beginPath();
			for(var i = 0; i < numSpikes * 2; i++)
			{
				var r = (i % 2 === 0) ? outerR : innerR;
				var theta = (i * Math.PI) / numSpikes;
				var sx = Math.cos(theta) * r;
				var sy = Math.sin(theta) * r;
				if(i === 0) context.moveTo(sx, sy);
				else context.lineTo(sx, sy);
			}
			context.closePath();
			context.fill();
		context.restore();
	}

	// Draws the "YOU WIN" text object shown in Panel 5
	this.drawText = function()
	{
		context.save();
			context.fillStyle = this.color;
			context.font = this.font;
			context.textAlign = "center";
			context.textBaseline = "middle";
			context.fillText(this.text, this.x, this.y);
		context.restore();
	}
	
	this.move = function()
	{
		this.x += this.vx;
		this.y += this.vy;
	}
	
	this.left = function() 
	{
		return {x: this.x - this.width/2, y: this.y};
	}
	this.right = function() 
	{
		return {x: this.x + this.width/2, y: this.y};
	}
	this.top = function() 
	{
		return {x: this.x, y: this.y - this.height/2};
	}
	this.bottom = function() 
	{
		return {x: this.x, y: this.y + this.height/2};
	}
	
	this.hitTestObject = function(obj)
	{
		if(this.left().x <= obj.right().x && 
		   this.right().x >= obj.left().x &&
		   this.top().y <= obj.bottom().y &&
		   this.bottom().y >= obj.top().y)
		{
			return true;
		}
		return false;
	}
		
	this.hitTestPoint = function(obj)
	{
		if(obj.x >= this.left().x && 
		   obj.x <= this.right().x &&
		   obj.y >= this.top().y &&  
		   obj.y <= this.bottom().y)
		{
			return true;
		}
		return false;
	}
	
	this.radius = function(newRadius)
	{
		if(newRadius == undefined)
		{
			return this.width/2; 
		}
		else
		{
			return newRadius;
		}
	}
	
	this.drawDebug = function()
	{
		var size = 5;
		context.save();
			context.fillStyle = "black";
			context.fillRect(this.left().x - size/2, this.left().y - size/2, size, size);
			context.fillRect(this.right().x - size/2, this.right().y - size/2, size, size);
			context.fillRect(this.top().x - size/2, this.top().y - size/2, size, size);
			context.fillRect(this.bottom().x - size/2, this.bottom().y - size/2, size, size);
			context.fillRect(this.x - size/2, this.y - size/2, size, size);
		context.restore();
	}
}