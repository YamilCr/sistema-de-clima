package edu.myweather.monolitic;

import java.awt.Dimension;
import java.awt.event.ActionEvent;
import java.awt.event.ActionListener;
import java.io.IOException;
import java.io.StringReader;
import java.net.URL;

import javax.swing.JButton;
import javax.swing.JFrame;
import javax.swing.JLabel;
import javax.swing.JPanel;
import javax.xml.parsers.DocumentBuilder;
import javax.xml.parsers.DocumentBuilderFactory;
import javax.xml.parsers.ParserConfigurationException;

import org.w3c.dom.Document;
import org.w3c.dom.Node;
import org.xml.sax.InputSource;
import org.xml.sax.SAXException;

import NET.webserviceX.www.GlobalWeatherLocator;
import NET.webserviceX.www.GlobalWeatherSoapStub;

public class FullLogic {

	public void initUI() {
		// UI set
		JFrame mainW = new JFrame("My Weather");
		mainW.setMinimumSize(new Dimension(340, 200));

		JPanel panel = new JPanel();
		panel.setLayout(null);

		mainW.add(panel);

		
		final JLabel label1 = new JLabel("Temperatura:");
		label1.setHorizontalAlignment(javax.swing.JLabel.CENTER);
		label1.setBounds(10, 10, 100, 20);
		panel.add(label1);
		
		final JLabel label2 = new JLabel("");
		label2.setHorizontalAlignment(javax.swing.JLabel.CENTER);
		label2.setBounds(10, 30, 100, 20);
		panel.add(label2);

		JButton btn1 = new JButton("Actualizar");
		btn1.setHorizontalAlignment(javax.swing.JLabel.CENTER);
		btn1.setBounds(10, 70, 100, 20);
		panel.add(btn1);

		
		final JLabel label3 = new JLabel("Humedad:");
		label3.setHorizontalAlignment(javax.swing.JLabel.CENTER);
		label3.setBounds(150, 10, 100, 20);
		panel.add(label3);
		
		final JLabel label4 = new JLabel("");
		label4.setHorizontalAlignment(javax.swing.JLabel.CENTER);
		label4.setBounds(150, 30, 100, 20);
		panel.add(label4);

		JButton btn2 = new JButton("Actualizar");
		btn2.setHorizontalAlignment(javax.swing.JLabel.CENTER);
		btn2.setBounds(150, 70, 100, 20);
		panel.add(btn2);
		
		
		
		mainW.pack();
		mainW.setVisible(true);
		
		
		btn1.addActionListener(new ActionListener() {

			@Override
			public void actionPerformed(ActionEvent e) {

				new Thread(new Runnable() {

					@Override
					public void run() {

						String currentW = getCurrentTemperatura();
						label2.setText(currentW);
					}

				}).start();

			}

		});
		
		btn2.addActionListener(new ActionListener() {

			@Override
			public void actionPerformed(ActionEvent e) {

				String currentW = getCurrentHumedad();
				label4.setText(currentW);

			}

		});

	}

	protected String getCurrentTemperatura() {

		return getCurrentTemperaturaFromAvailableService();
	}
	
	protected String getCurrentHumedad() {

		return getCurrentHumedadFromAvailableService();
	}

	private String getCurrentTemperaturaFromAvailableService() {

		try {
			GlobalWeatherSoapStub service = (GlobalWeatherSoapStub) new GlobalWeatherLocator()
					.getGlobalWeatherSoap(new URL(
							"http://www.webservicex.net/globalweather.asmx"));
			String weather = service.getWeather("Comodoro Rivadavia",
					"Argentina");

			System.out.println(weather);

			return getTemperature(weather);
		} catch (Exception e) {
			e.printStackTrace();
		}

		return null;
	}
	
	private String getCurrentHumedadFromAvailableService() {

		try {
			GlobalWeatherSoapStub service = (GlobalWeatherSoapStub) new GlobalWeatherLocator()
					.getGlobalWeatherSoap(new URL(
							"http://www.webservicex.net/globalweather.asmx"));
			String weather = service.getWeather("Comodoro Rivadavia",
					"Argentina");

			System.out.println(weather);

			return getHumedad(weather);
		} catch (Exception e) {
			e.printStackTrace();
		}

		return null;
	}

	private String getTemperature(String xml) {

		DocumentBuilderFactory dbf = DocumentBuilderFactory.newInstance();
		DocumentBuilder db = null;
		String temperature = "";
		try {
			db = dbf.newDocumentBuilder();
			InputSource is = new InputSource();
			is.setCharacterStream(new StringReader(xml));
			try {
				Document doc = db.parse(is);
				Node temperatureNode = doc.getDocumentElement()
						.getElementsByTagName("Temperature").item(0);
				temperature = temperatureNode.getTextContent();

			} catch (SAXException e) {
				// handle SAXException
			} catch (IOException e) {
				// handle IOException
			}
		} catch (ParserConfigurationException e1) {
			// handle ParserConfigurationException
		}
		return temperature;
	}

	private String getHumedad(String xml) {

		DocumentBuilderFactory dbf = DocumentBuilderFactory.newInstance();
		DocumentBuilder db = null;
		String humedad = "";
		try {
			db = dbf.newDocumentBuilder();
			InputSource is = new InputSource();
			is.setCharacterStream(new StringReader(xml));
			try {
				Document doc = db.parse(is);
				Node humedadNode = doc.getDocumentElement()
						.getElementsByTagName("RelativeHumidity").item(0);
				humedad = humedadNode.getTextContent();

			} catch (SAXException e) {
				// handle SAXException
			} catch (IOException e) {
				// handle IOException
			}
		} catch (ParserConfigurationException e1) {
			// handle ParserConfigurationException
		}
		return humedad;
	}

}
